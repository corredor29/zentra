using System;
using System.Collections.Generic;
using System.Globalization;
using System.Linq;
using System.Threading.Tasks;
using Application.Contracts.Repositories.Common;
using Application.Contracts.Services.Budgets;
using Application.Contracts.Services.Identity;
using Application.Contracts.Services.Realtime;
using Application.DTOs.Productivity.Responses;
using Application.DTOs.Transactions.Responses;

namespace Application.Services.Realtime
{
    public class RealtimeEventPublisher : IRealtimeEventPublisher
    {
        private static readonly CultureInfo MoneyCulture = CultureInfo.GetCultureInfo("es-CO");

        private readonly IUnitOfWork _unitOfWork;
        private readonly IRealtimeNotifier _notifier;
        private readonly IRealtimeNotificationService _notificationService;
        private readonly ISignalrConnectionService _connectionService;
        private readonly IDailySpendingSnapshotService _dailySnapshotService;
        private readonly ICategoryBudgetService _categoryBudgetService;
        private readonly IUserClock _userClock;

        public RealtimeEventPublisher(
            IUnitOfWork unitOfWork,
            IRealtimeNotifier notifier,
            IRealtimeNotificationService notificationService,
            ISignalrConnectionService connectionService,
            IDailySpendingSnapshotService dailySnapshotService,
            ICategoryBudgetService categoryBudgetService,
            IUserClock userClock)
        {
            _unitOfWork = unitOfWork;
            _notifier = notifier;
            _notificationService = notificationService;
            _connectionService = connectionService;
            _dailySnapshotService = dailySnapshotService;
            _categoryBudgetService = categoryBudgetService;
            _userClock = userClock;
        }

        public async Task PublishDailyLimitUpdatedAsync(Guid userId, Guid monthlyPeriodId)
        {
            var dailyStatus = await _dailySnapshotService.CalculateAndSaveTodaySnapshotAsync(userId, monthlyPeriodId);

            // El contador en vivo es el "Tope Diario Hoy": un cambio en otro mes no debe sobrescribirlo.
            var period = await _unitOfWork.MonthlyPeriods.GetByIdAsync(monthlyPeriodId);
            if (period is not null && period.Year.Value == dailyStatus.Date.Year && period.Month.Value == dailyStatus.Date.Month)
                await _unitOfWork.RunAfterCommitAsync(() => _notifier.NotifyDailyLimitUpdatedAsync(userId, dailyStatus));
        }

        public async Task PublishCurrentDailyLimitUpdatedAsync(Guid userId)
        {
            var calendar = await _userClock.GetCalendarAsync(userId);
            var period = await _unitOfWork.MonthlyPeriods.GetByYearAndMonthAsync(userId, calendar.Today.Year, calendar.Today.Month);

            if (period is not null)
                await PublishDailyLimitUpdatedAsync(userId, period.Id);
        }

        public async Task PublishMobilePaymentCapturedAsync(Guid userId, PendingMobileNotificationResponse notification)
        {
            var amount = notification.ExtractedAmount.ToString("N0", MoneyCulture);

            var isAutoRegistered = notification.GeneratedTransactionId.HasValue;

            var stored = await _notificationService.CreateAsync(
                userId,
                "MOBILE_PAYMENT_CAPTURED",
                isAutoRegistered
                    ? $"Pago registrado desde {notification.InstitutionName}"
                    : $"Pago detectado en {notification.InstitutionName}",
                isAutoRegistered
                    ? $"Registramos automáticamente ${amount} en {notification.ExtractedMerchantName}."
                    : $"Se detectó un movimiento por ${amount} en {notification.ExtractedMerchantName}. Confirma su categoría.",
                notification.LogId
            );

            await _unitOfWork.RunAfterCommitAsync(async () =>
            {
                var sent = await _notifier.NotifyMobilePaymentCapturedAsync(userId, notification);
                await MarkDeliveredIfReceivedAsync(userId, stored.Id, sent);
            });
        }

        public async Task PublishWeeklyActivitySyncedAsync(Guid userId, Guid activityId, DateOnly? previousWeekMondayDate = null)
        {
            var schedule = await _unitOfWork.ActivitySchedules.GetByActivityIdAsync(activityId);

            await _unitOfWork.RunAfterCommitAsync(() => _notifier.NotifyWeeklyActivitySyncedAsync(
                userId,
                new WeeklyActivitySyncedEvent(activityId, schedule?.WeekMondayDate, previousWeekMondayDate)));
        }

        public async Task<IReadOnlyDictionary<Guid, string>> CaptureBudgetLevelsAsync(
            Guid userId,
            Guid monthlyPeriodId,
            IEnumerable<Guid> categoryIds)
        {
            var levels = new Dictionary<Guid, string>();

            foreach (var categoryId in categoryIds.Distinct())
            {
                var budget = await _unitOfWork.CategoryBudgets.GetByPeriodAndCategoryAsync(monthlyPeriodId, categoryId);
                if (budget is null) continue;

                var status = await _categoryBudgetService.GetStatusByIdAsync(userId, budget.Id);
                if (status is not null)
                    levels[budget.Id] = status.SemaphoreStatus;
            }

            return levels;
        }

        public async Task<IReadOnlyDictionary<Guid, string>> CaptureCurrentBudgetLevelsAsync(Guid userId, IEnumerable<Guid> categoryIds)
        {
            var calendar = await _userClock.GetCalendarAsync(userId);
            var period = await _unitOfWork.MonthlyPeriods.GetByYearAndMonthAsync(userId, calendar.Today.Year, calendar.Today.Month);

            return period is null
                ? new Dictionary<Guid, string>()
                : await CaptureBudgetLevelsAsync(userId, period.Id, categoryIds);
        }

        public async Task PublishBudgetThresholdCrossingsAsync(Guid userId, IReadOnlyDictionary<Guid, string> levelsBefore)
        {
            foreach (var (categoryBudgetId, levelBefore) in levelsBefore)
            {
                var status = await _categoryBudgetService.GetStatusByIdAsync(userId, categoryBudgetId);
                if (status is null || SeverityOf(status.SemaphoreStatus) <= SeverityOf(levelBefore))
                    continue;

                var stored = await _notificationService.CreateAsync(
                    userId,
                    "BUDGET_THRESHOLD_ALERT",
                    $"Alerta de presupuesto: {status.CategoryName}",
                    $"Ya consumiste el {status.ConsumedPercentage.ToString("0.##", MoneyCulture)}% del presupuesto de {status.CategoryName}.",
                    categoryBudgetId
                );

                await _unitOfWork.RunAfterCommitAsync(async () =>
                {
                    var sent = await _notifier.NotifyBudgetThresholdAlertAsync(userId, status);
                    await MarkDeliveredIfReceivedAsync(userId, stored.Id, sent);
                });
            }
        }

        private async Task MarkDeliveredIfReceivedAsync(Guid userId, Guid notificationId, bool sent)
        {
            if (!sent) return;

            // SignalR no falla al enviar a un grupo vacío: sin conexiones activas nadie recibió el evento.
            var connections = await _connectionService.GetActiveConnectionIdsByUserAsync(userId);
            if (connections.Count > 0)
                await _notificationService.MarkAsDeliveredAsync(notificationId);
        }

        private static int SeverityOf(string semaphoreStatus) => semaphoreStatus switch
        {
            "RED" => 2,
            "YELLOW" => 1,
            _ => 0
        };
    }
}
