using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Application.Contracts.Repositories.Common;
using Application.Contracts.Services.Budgets;
using Application.Contracts.Services.Catalogs;
using Application.Contracts.Services.Identity;
using Application.Contracts.Services.Realtime;
using Application.Contracts.Services.Transactions;
using Application.DTOs.Catalogs.Requests;
using Application.DTOs.Transactions.Requests;
using Application.DTOs.Transactions.Responses;
using Domain.Entities.Catalogs;
using Domain.Entities.Transactions;
using Domain.ValueObjects.Transactions.MobileNotificationLog;

namespace Application.Services.Transactions
{
    public class MobileNotificationLogService : IMobileNotificationLogService
    {
        private const int MaxRawTextLength = 1000;

        // Android puede repetir la misma notificación al actualizarla o al reintentar el envío.
        private static readonly TimeSpan DuplicateWindow = TimeSpan.FromMinutes(2);

        private readonly IUnitOfWork _unitOfWork;
        private readonly IUserDeviceService _userDeviceService;
        private readonly INotificationParserRuleService _parserRuleService;
        private readonly IMerchantService _merchantService;
        private readonly ITransactionService _transactionService;
        private readonly IRealtimeEventPublisher _realtimePublisher;
        private readonly IUserClock _userClock;
        private readonly ICategoryBudgetService _categoryBudgetService;
        private readonly TimeProvider _timeProvider;

        public MobileNotificationLogService(
            IUnitOfWork unitOfWork,
            IUserDeviceService userDeviceService,
            INotificationParserRuleService parserRuleService,
            IMerchantService merchantService,
            ITransactionService transactionService,
            IRealtimeEventPublisher realtimePublisher,
            IUserClock userClock,
            ICategoryBudgetService categoryBudgetService,
            TimeProvider timeProvider)
        {
            _unitOfWork = unitOfWork;
            _userDeviceService = userDeviceService;
            _parserRuleService = parserRuleService;
            _merchantService = merchantService;
            _transactionService = transactionService;
            _realtimePublisher = realtimePublisher;
            _userClock = userClock;
            _categoryBudgetService = categoryBudgetService;
            _timeProvider = timeProvider;
        }

        public async Task<IReadOnlyList<PendingMobileNotificationResponse>> GetUnreconciledByUserIdAsync(Guid userId)
        {
            var logs = await _unitOfWork.MobileNotificationLogs.GetUnreconciledByUserIdAsync(userId);
            var merchants = await _unitOfWork.Merchants.GetByUserIdAsync(userId);

            return logs
                .Select(log => BuildDto(
                    log,
                    log.MatchedRule?.Institution?.Name.Value ?? "Notificación Bancaria",
                    FindMerchant(merchants, log.ExtractedMerchantName.Value)))
                .ToList();
        }

        public Task<CaptureMobileNotificationResponse> CaptureAsync(CaptureMobileNotificationRequest request)
            => _unitOfWork.ExecuteInTransactionAsync(() => CaptureCoreAsync(request));

        private async Task<CaptureMobileNotificationResponse> CaptureCoreAsync(CaptureMobileNotificationRequest request)
        {
            var device = await _userDeviceService.AuthenticateWebhookAsync(request.DeviceIdentifier, request.WebhookSecretKey)
                ?? throw new UnauthorizedAccessException("Dispositivo no autorizado o WebhookSecretKey inválida.");

            var institution = await _unitOfWork.FinancialInstitutions.GetByAndroidPackageNameAsync(request.AndroidPackageName)
                ?? throw new InvalidOperationException($"El paquete Android '{request.AndroidPackageName}' no corresponde a una entidad configurada.");

            if (_parserRuleService.IsInflow(request.RawNotificationText))
                return new CaptureMobileNotificationResponse(CaptureOutcomes.InflowIgnored, null);

            var parsed = await _parserRuleService.TryParseNotificationAsync(institution.Id, request.RawNotificationText);

            // Promociones, códigos y avisos del banco no son pagos: no se guardan ni inventan un monto.
            if (parsed is null)
                return new CaptureMobileNotificationResponse(CaptureOutcomes.Ignored, null);

            var rawText = request.RawNotificationText.Length > MaxRawTextLength
                ? request.RawNotificationText[..MaxRawTextLength]
                : request.RawNotificationText;

            var merchants = await _unitOfWork.Merchants.GetByUserIdAsync(device.UserId);
            var merchant = FindMerchant(merchants, parsed.Value.MerchantName);

            // Con identificador, dos compras iguales seguidas son dos pagos y un reintento tardío sigue siendo el mismo
            var now = _timeProvider.GetUtcNow();
            var duplicate = request.ClientEventId is not null
                ? await _unitOfWork.MobileNotificationLogs.GetByClientEventIdAsync(device.Id, request.ClientEventId)
                : await _unitOfWork.MobileNotificationLogs.FindRecentDuplicateAsync(device.Id, rawText, now - DuplicateWindow);

            if (duplicate is not null)
                return new CaptureMobileNotificationResponse(
                    CaptureOutcomes.Duplicate,
                    BuildDto(duplicate, institution.Name.Value, merchant));

            var log = new MobileNotificationLog(
                device.Id,
                new RawNotificationText(rawText),
                new ExtractedAmount(parsed.Value.Amount),
                new ExtractedMerchantName(parsed.Value.MerchantName),
                parsed.Value.MatchedRuleId,
                request.ClientEventId,
                // Un celular con el reloj adelantado no debe perder el pago ni dejarlo en el futuro
                request.OccurredAt < now ? request.OccurredAt : now
            );

            var autoRegistration = await TryBuildAutomaticRegistrationAsync(device.UserId, institution.Id, merchant, log);
            if (autoRegistration is not null)
            {
                // La transacción va primero: el log aún no existe y el tope publicado no cuenta el pago dos veces.
                var transaction = await _transactionService.RegisterAsync(device.UserId, autoRegistration);
                log.ReconcileWithTransaction(transaction.Id);
            }

            await _unitOfWork.MobileNotificationLogs.AddAsync(log);
            await _unitOfWork.SaveChangesAsync();

            var dto = BuildDto(log, institution.Name.Value, merchant);
            await _realtimePublisher.PublishMobilePaymentCapturedAsync(device.UserId, dto);

            if (autoRegistration is not null)
                return new CaptureMobileNotificationResponse(CaptureOutcomes.AutoReconciled, dto);

            // El pago sin clasificar ya reduce el Tope Diario mientras el usuario le asigna categoría.
            await _realtimePublisher.PublishCurrentDailyLimitUpdatedAsync(device.UserId);
            return new CaptureMobileNotificationResponse(CaptureOutcomes.PendingReconciliation, dto);
        }

        public Task<TransactionResponse> ReconcileAsync(Guid userId, ReconcileMobileNotificationRequest request)
            => _unitOfWork.ExecuteInTransactionAsync(() => ReconcileCoreAsync(userId, request));

        private async Task<TransactionResponse> ReconcileCoreAsync(Guid userId, ReconcileMobileNotificationRequest request)
        {
            var log = await GetOwnedLogAsync(userId, request.NotificationLogId);

            if (log.IsReconciled)
                throw new InvalidOperationException("Esta notificación ya fue conciliada anteriormente.");

            var merchantId = await ResolveMerchantForReconciliationAsync(userId, log, request);

            var txResponse = await _transactionService.RegisterAsync(
                userId,
                new RegisterTransactionRequest(
                    request.MonthlyPeriodId,
                    request.FinancialAccountId,
                    $"Pago en {log.ExtractedMerchantName.Value}",
                    log.ExtractedAmount.Value,
                    false,
                    merchantId,
                    new List<CategorySplitItemRequest>
                    {
                        new(request.CategoryId, log.ExtractedAmount.Value)
                    },
                    OccurredAt: log.CapturedAt
                ));

            log.ReconcileWithTransaction(txResponse.Id);
            _unitOfWork.MobileNotificationLogs.Update(log);
            await _unitOfWork.SaveChangesAsync();

            // Durante el registro el pago contó como transacción y como pendiente; este envío deja el valor correcto.
            await _realtimePublisher.PublishCurrentDailyLimitUpdatedAsync(userId);

            return txResponse;
        }

        public async Task DismissAsync(Guid userId, Guid notificationLogId)
        {
            var log = await GetOwnedLogAsync(userId, notificationLogId);

            if (log.IsReconciled)
                throw new InvalidOperationException("Una notificación conciliada no se puede descartar; elimina la transacción generada.");

            _unitOfWork.MobileNotificationLogs.Delete(log);
            await _unitOfWork.SaveChangesAsync();

            await _realtimePublisher.PublishCurrentDailyLimitUpdatedAsync(userId);
        }

        private async Task<RegisterTransactionRequest?> TryBuildAutomaticRegistrationAsync(
            Guid userId,
            Guid institutionId,
            Merchant? merchant,
            MobileNotificationLog log)
        {
            if (merchant?.DefaultCategoryId is not Guid categoryId)
                return null;

            var category = await _unitOfWork.Categories.GetByIdAsync(categoryId);
            if (category is null || !category.IsActive)
                return null;

            // El pago pertenece al mes en que ocurrió, aunque la cola del celular lo entregue después
            var paymentDate = (await _userClock.GetCalendarAsync(userId)).DateOf(log.CapturedAt);
            var period = await _unitOfWork.MonthlyPeriods.GetByYearAndMonthAsync(userId, paymentDate.Year, paymentDate.Month);
            if (period is null || period.IsClosed)
                return null;

            if (await _categoryBudgetService.FindOverdraftAsync(period.Id, categoryId, log.ExtractedAmount.Value) is not null)
                return null;

            // Con varias cuentas en el mismo banco no se puede saber de cuál salió el dinero: decide el usuario.
            var accounts = await _unitOfWork.FinancialAccounts.GetActiveByUserIdAsync(userId);
            var institutionAccounts = accounts.Where(a => a.InstitutionId == institutionId).ToList();
            if (institutionAccounts.Count != 1)
                return null;

            return new RegisterTransactionRequest(
                period.Id,
                institutionAccounts[0].Id,
                $"Pago en {log.ExtractedMerchantName.Value}",
                log.ExtractedAmount.Value,
                false,
                merchant.Id,
                new List<CategorySplitItemRequest>
                {
                    new(categoryId, log.ExtractedAmount.Value)
                },
                OccurredAt: log.CapturedAt
            );
        }

        private async Task<Guid?> ResolveMerchantForReconciliationAsync(
            Guid userId,
            MobileNotificationLog log,
            ReconcileMobileNotificationRequest request)
        {
            var merchantName = log.ExtractedMerchantName.Value;

            // Aprender el nombre genérico haría que todo pago sin comercio se clasificara solo en esta categoría.
            if (merchantName == NotificationParserRuleService.UnknownMerchantName)
                return null;

            var merchants = await _unitOfWork.Merchants.GetByUserIdAsync(userId);
            var merchantId = FindMerchant(merchants, merchantName)?.Id;

            if (merchantId is null)
            {
                var (created, _) = await _merchantService.GetOrCreateByNameAsync(userId, new CreateMerchantRequest(merchantName, null));
                merchantId = created.Id;
            }

            if (request.SaveCategoryAsDefaultForMerchant)
                await _merchantService.AssignDefaultCategoryAsync(userId, merchantId.Value, request.CategoryId);

            return merchantId;
        }

        private async Task<MobileNotificationLog> GetOwnedLogAsync(Guid userId, Guid notificationLogId)
        {
            var log = await _unitOfWork.MobileNotificationLogs.GetByIdAsync(notificationLogId)
                ?? throw new InvalidOperationException("El registro de notificación móvil no existe.");

            var device = await _unitOfWork.UserDevices.GetByIdAsync(log.UserDeviceId);
            if (device is null || device.UserId != userId)
                throw new InvalidOperationException("No tienes permiso sobre esta notificación.");

            return log;
        }

        // Los bancos no son consistentes con mayúsculas: "EXITO" y "Exito" son el mismo comercio.
        private static Merchant? FindMerchant(IReadOnlyList<Merchant> merchants, string merchantName)
            => merchants.FirstOrDefault(m => string.Equals(m.Name.Value, merchantName, StringComparison.OrdinalIgnoreCase));

        private static PendingMobileNotificationResponse BuildDto(
            MobileNotificationLog log,
            string institutionName,
            Merchant? merchant) => new(
                log.Id,
                institutionName,
                log.RawNotificationText.Value,
                log.ExtractedAmount.Value,
                log.ExtractedMerchantName.Value,
                merchant?.DefaultCategoryId,
                log.CapturedAt,
                log.GeneratedTransactionId
            );
    }
}
