using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Application.Contracts.Repositories.Common;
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
        private readonly IUnitOfWork _unitOfWork;
        private readonly ITransactionCategorySplitService _splitService;
        private readonly ITransactionDebtSettlementService _debtSettlementService;
        private readonly ITransactionGoalDepositService _goalDepositService;
        private readonly IRealtimeEventPublisher _realtimePublisher;

        public TransactionService(
            IUnitOfWork unitOfWork,
            ITransactionCategorySplitService splitService,
            ITransactionDebtSettlementService debtSettlementService,
            ITransactionGoalDepositService goalDepositService,
            IRealtimeEventPublisher realtimePublisher)
        {
            _unitOfWork = unitOfWork;
            _splitService = splitService;
            _debtSettlementService = debtSettlementService;
            _goalDepositService = goalDepositService;
            _realtimePublisher = realtimePublisher;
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

        public async Task<TransactionResponse> RegisterAsync(Guid userId, RegisterTransactionRequest request)
        {
            var period = await _unitOfWork.MonthlyPeriods.GetByIdAsync(request.MonthlyPeriodId)
                ?? throw new InvalidOperationException("El periodo mensual no existe.");

            if (period.UserId != userId)
                throw new InvalidOperationException("No tienes permiso sobre este periodo mensual.");

            var account = await _unitOfWork.FinancialAccounts.GetByIdAsync(request.FinancialAccountId)
                ?? throw new InvalidOperationException("La cuenta financiera seleccionada no existe.");

            if (account.UserId != userId)
                throw new InvalidOperationException("No tienes permiso sobre esta cuenta financiera.");

            await EnsureLinkedEntitiesBelongToUserAsync(userId, request);

            if (request.CategorySplits is not null && request.CategorySplits.Count > 0)
            {
                var splitsSum = request.CategorySplits.Sum(s => s.AllocatedAmount);
                if (Math.Round(splitsSum, 2) != Math.Round(request.TotalAmount, 2))
                    throw new InvalidOperationException(
                        $"La suma de las categorías ({splitsSum:C2}) debe ser exactamente igual al monto total de la transacción ({request.TotalAmount:C2}).");
            }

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
                request.OccurredAt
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

        public async Task DeleteAsync(Guid userId, Guid transactionId)
        {
            var tx = await _unitOfWork.Transactions.GetByIdAsync(transactionId);
            if (tx is null) return;

            var period = await _unitOfWork.MonthlyPeriods.GetByIdAsync(tx.MonthlyPeriodId);
            if (period is null || period.UserId != userId)
                return;

            _unitOfWork.Transactions.Delete(tx);
            await _unitOfWork.SaveChangesAsync();

            await _realtimePublisher.PublishDailyLimitUpdatedAsync(userId, period.Id);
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