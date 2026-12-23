using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Application.Contracts.Repositories.Common;
using Application.Contracts.Services.Budgets;
using Application.Contracts.Services.Realtime;
using Application.Contracts.Services.Transactions;
using Application.DTOs.Transactions.Requests;
using Application.DTOs.Transactions.Responses;
using Domain.Entities.Transactions;
using Domain.ValueObjects.Transactions.Transaction;

namespace Application.Services.Transactions
{
    public class TransactionService : ITransactionService
    {
        // Margen para relojes de celular ligeramente adelantados
        private static readonly TimeSpan ClockTolerance = TimeSpan.FromMinutes(5);

        private readonly IUnitOfWork _unitOfWork;
        private readonly ITransactionCategorySplitService _splitService;
        private readonly ITransactionDebtSettlementService _debtSettlementService;
        private readonly ITransactionGoalDepositService _goalDepositService;
        private readonly IRealtimeEventPublisher _realtimePublisher;
        private readonly ICategoryBudgetService _categoryBudgetService;
        private readonly TimeProvider _timeProvider;

        public TransactionService(
            IUnitOfWork unitOfWork,
            ITransactionCategorySplitService splitService,
            ITransactionDebtSettlementService debtSettlementService,
            ITransactionGoalDepositService goalDepositService,
            IRealtimeEventPublisher realtimePublisher,
            ICategoryBudgetService categoryBudgetService,
            TimeProvider timeProvider)
        {
            _unitOfWork = unitOfWork;
            _splitService = splitService;
            _debtSettlementService = debtSettlementService;
            _goalDepositService = goalDepositService;
            _realtimePublisher = realtimePublisher;
            _categoryBudgetService = categoryBudgetService;
            _timeProvider = timeProvider;
        }

        public async Task<IReadOnlyList<TransactionResponse>> GetByMonthlyPeriodIdAsync(Guid userId, Guid monthlyPeriodId)
        {
            var period = await _unitOfWork.MonthlyPeriods.GetByIdAsync(monthlyPeriodId);
            if (period is null || period.UserId != userId)
                return Array.Empty<TransactionResponse>();

            var transactions = await _unitOfWork.Transactions.GetByMonthlyPeriodIdAsync(monthlyPeriodId);
            var results = new List<TransactionResponse>(transactions.Count);

            foreach (var tx in transactions.OrderByDescending(t => t.OccurredAt))
            {
                results.Add(await BuildTransactionDtoAsync(userId, tx));
            }

            return results;
        }

        public async Task<TransactionResponse?> GetByIdAsync(Guid userId, Guid transactionId)
        {
            var tx = await _unitOfWork.Transactions.GetByIdAsync(transactionId);
            if (tx is null) return null;

            var period = await _unitOfWork.MonthlyPeriods.GetByIdAsync(tx.MonthlyPeriodId);
            if (period is null || period.UserId != userId)
                return null;

            return await BuildTransactionDtoAsync(userId, tx);
        }

        public Task<TransactionResponse> RegisterAsync(Guid userId, RegisterTransactionRequest request)
            => _unitOfWork.ExecuteInTransactionAsync(() => RegisterCoreAsync(userId, request));

        private async Task<TransactionResponse> RegisterCoreAsync(Guid userId, RegisterTransactionRequest request)
        {
            await _unitOfWork.MonthlyPeriods.LockAsync(request.MonthlyPeriodId);

            var period = await _unitOfWork.MonthlyPeriods.GetByIdAsync(request.MonthlyPeriodId)
                ?? throw new InvalidOperationException("El periodo mensual no existe.");

            if (period.UserId != userId)
                throw new InvalidOperationException("No tienes permiso sobre este periodo mensual.");

            period.EnsureOpen();

            var now = _timeProvider.GetUtcNow();
            if (request.OccurredAt > now + ClockTolerance)
                throw new InvalidOperationException("La fecha del movimiento no puede ser futura.");

            var account = await _unitOfWork.FinancialAccounts.GetByIdAsync(request.FinancialAccountId)
                ?? throw new InvalidOperationException("La cuenta financiera seleccionada no existe.");

            if (account.UserId != userId)
                throw new InvalidOperationException("No tienes permiso sobre esta cuenta financiera.");

            await EnsureLinkedEntitiesBelongToUserAsync(userId, request);

            if (request.CategorySplits is not null && request.CategorySplits.Count > 0)
            {
                if (request.CategorySplits.DistinctBy(s => s.CategoryId).Count() != request.CategorySplits.Count)
                    throw new InvalidOperationException("Cada categoría puede aparecer una sola vez en la división del gasto.");

                var splitsSum = request.CategorySplits.Sum(s => s.AllocatedAmount);
                if (Math.Round(splitsSum, 2) != Math.Round(request.TotalAmount, 2))
                    throw new InvalidOperationException(
                        $"La suma de las categorías ({splitsSum:C2}) debe ser exactamente igual al monto total de la transacción ({request.TotalAmount:C2}).");
            }

            if (!request.IsInflow)
                await EnsureBudgetsCoverAsync(period.Id, request.CategorySplits);

            var budgetLevelsBefore = await _realtimePublisher.CaptureBudgetLevelsAsync(
                userId,
                period.Id,
                request.CategorySplits?.Select(s => s.CategoryId) ?? Enumerable.Empty<Guid>());

            var transaction = new Transaction(
                period.Id,
                account.Id,
                new TransactionDescription(request.Description),
                new TransactionTotalAmount(request.TotalAmount),
                request.IsInflow,
                request.MerchantId,
                request.OccurredAt ?? now
            );

            await _unitOfWork.Transactions.AddAsync(transaction);
            await _unitOfWork.SaveChangesAsync();

            if (request.CategorySplits is not null && request.CategorySplits.Count > 0)
            {
                await _splitService.AllocateSplitsAsync(transaction.Id, request.CategorySplits);
            }

            if (request.DebtInstallmentId.HasValue)
            {
                await _debtSettlementService.ApplyTransactionToInstallmentAsync(
                    transaction.Id,
                    request.DebtInstallmentId.Value,
                    request.TotalAmount);
            }

            if (request.SavingsGoalId.HasValue)
            {
                await _goalDepositService.LinkTransactionToGoalAsync(
                    transaction.Id,
                    request.SavingsGoalId.Value);
            }

            await _realtimePublisher.PublishDailyLimitUpdatedAsync(userId, period.Id);
            await _realtimePublisher.PublishBudgetThresholdCrossingsAsync(userId, budgetLevelsBefore);

            return await BuildTransactionDtoAsync(userId, transaction);
        }

        public Task DeleteAsync(Guid userId, Guid transactionId)
            => _unitOfWork.ExecuteInTransactionAsync(() => DeleteCoreAsync(userId, transactionId));

        private async Task DeleteCoreAsync(Guid userId, Guid transactionId)
        {
            var tx = await _unitOfWork.Transactions.GetByIdAsync(transactionId);
            if (tx is null) return;

            var period = await _unitOfWork.MonthlyPeriods.GetByIdAsync(tx.MonthlyPeriodId);
            if (period is null || period.UserId != userId)
                return;

            period.EnsureOpen();

            _unitOfWork.Transactions.Delete(tx);
            await _unitOfWork.SaveChangesAsync();

            await _realtimePublisher.PublishDailyLimitUpdatedAsync(userId, period.Id);
        }

        private async Task EnsureBudgetsCoverAsync(Guid monthlyPeriodId, IReadOnlyList<CategorySplitItemRequest>? splits)
        {
            foreach (var group in (splits ?? Array.Empty<CategorySplitItemRequest>()).GroupBy(s => s.CategoryId))
            {
                var overdraft = await _categoryBudgetService.FindOverdraftAsync(monthlyPeriodId, group.Key, group.Sum(s => s.AllocatedAmount));
                if (overdraft is not null)
                    throw overdraft;
            }
        }

        private async Task EnsureLinkedEntitiesBelongToUserAsync(Guid userId, RegisterTransactionRequest request)
        {
            if (request.MerchantId.HasValue)
            {
                var merchant = await _unitOfWork.Merchants.GetByIdAsync(request.MerchantId.Value);
                if (merchant is null || merchant.UserId != userId)
                    throw new InvalidOperationException("El comercio no existe o no pertenece al usuario.");
            }

            if (request.CategorySplits is not null)
            {
                foreach (var categoryId in request.CategorySplits.Select(s => s.CategoryId).Distinct())
                {
                    var category = await _unitOfWork.Categories.GetByIdAsync(categoryId);
                    if (category is null || category.UserId != userId)
                        throw new InvalidOperationException("La categoría no existe o no pertenece al usuario.");
                }
            }

            if (request.DebtInstallmentId.HasValue)
            {
                var installment = await _unitOfWork.DebtInstallments.GetByIdAsync(request.DebtInstallmentId.Value)
                    ?? throw new InvalidOperationException("La cuota de deuda especificada no existe.");

                var debt = await _unitOfWork.Debts.GetByIdAsync(installment.DebtId);
                if (debt is null || debt.UserId != userId)
                    throw new InvalidOperationException("La cuota de deuda no pertenece al usuario.");
            }

            if (request.SavingsGoalId.HasValue)
            {
                var goal = await _unitOfWork.SavingsGoals.GetByIdAsync(request.SavingsGoalId.Value);
                if (goal is null || goal.UserId != userId)
                    throw new InvalidOperationException("La meta de ahorro no existe o no pertenece al usuario.");
            }
        }

        private async Task<TransactionResponse> BuildTransactionDtoAsync(Guid userId, Transaction tx)
        {
            var account = tx.FinancialAccount ?? await _unitOfWork.FinancialAccounts.GetByIdAsync(tx.FinancialAccountId);
            string? merchantName = tx.Merchant?.Name.Value;

            if (merchantName is null && tx.MerchantId.HasValue)
            {
                var merchant = await _unitOfWork.Merchants.GetByIdAsync(tx.MerchantId.Value);
                merchantName = merchant?.Name.Value;
            }

            var splits = await _splitService.GetByTransactionIdAsync(userId, tx.Id);

            return new TransactionResponse(
                tx.Id,
                tx.Description.Value,
                tx.TotalAmount.Value,
                tx.IsInflow,
                account?.Name.Value ?? string.Empty,
                merchantName,
                tx.OccurredAt,
                splits
            );
        }
    }
}