using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using Application.Contracts.Repositories.Common;
using Application.Contracts.Services.Productivity;
using Application.Contracts.Services.Realtime;
using Domain.Entities.Productivity;
using Domain.ValueObjects.Productivity.ActivityFinancialCommitment;

namespace Application.Services.Productivity
{
    public class ActivityFinancialCommitmentService : IActivityFinancialCommitmentService
    {
        private readonly IUnitOfWork _unitOfWork;
        private readonly IRealtimeEventPublisher _realtimePublisher;

        public ActivityFinancialCommitmentService(IUnitOfWork unitOfWork, IRealtimeEventPublisher realtimePublisher)
        {
            _unitOfWork = unitOfWork;
            _realtimePublisher = realtimePublisher;
        }

        public async Task<ActivityFinancialCommitment?> GetByActivityIdAsync(Guid userId, Guid activityId)
        {
            var activity = await _unitOfWork.Activities.GetByIdAsync(activityId);
            if (activity is null || activity.UserId != userId)
                return null;

            return await _unitOfWork.ActivityFinancialCommitments.GetByActivityIdAsync(activityId);
        }

        public async Task<ActivityFinancialCommitment> AssignCommitmentAsync(
            Guid userId,
            Guid activityId,
            Guid budgetCategoryId,
            decimal reservedAmount,
            Guid? linkedDebtInstallmentId = null)
        {
            var activity = await _unitOfWork.Activities.GetByIdAsync(activityId);
            if (activity is null || activity.UserId != userId)
                throw new InvalidOperationException("La actividad no existe o no pertenece al usuario.");

            var category = await _unitOfWork.Categories.GetByIdAsync(budgetCategoryId);
            if (category is null || category.UserId != userId)
                throw new InvalidOperationException("La categoría presupuestal no existe o no pertenece al usuario.");

            if (linkedDebtInstallmentId.HasValue)
            {
                var installment = await _unitOfWork.DebtInstallments.GetByIdAsync(linkedDebtInstallmentId.Value)
                    ?? throw new InvalidOperationException("La cuota de deuda vinculada no existe.");

                var debt = await _unitOfWork.Debts.GetByIdAsync(installment.DebtId);
                if (debt is null || debt.UserId != userId)
                    throw new InvalidOperationException("La cuota de deuda vinculada no pertenece al usuario.");
            }

            var existing = await _unitOfWork.ActivityFinancialCommitments.GetByActivityIdAsync(activityId);
            var reservedVo = new ReservedAmount(reservedAmount);
            var budgetLevelsBefore = await _realtimePublisher.CaptureCurrentBudgetLevelsAsync(
                userId,
                new[] { existing?.BudgetCategoryId ?? budgetCategoryId });

            if (existing is not null)
            {
                existing.UpdateReservedAmount(reservedVo);
                await _unitOfWork.ActivityFinancialCommitments.UpdateAsync(existing);
                await _unitOfWork.SaveChangesAsync();
                await PublishCommitmentChangedAsync(userId, activityId, budgetLevelsBefore);
                return existing;
            }

            var commitment = new ActivityFinancialCommitment(
                activityId,
                budgetCategoryId,
                reservedVo,
                linkedDebtInstallmentId
            );

            await _unitOfWork.ActivityFinancialCommitments.AddAsync(commitment);
            await _unitOfWork.SaveChangesAsync();
            await PublishCommitmentChangedAsync(userId, activityId, budgetLevelsBefore);

            return commitment;
        }

        public async Task RemoveCommitmentAsync(Guid userId, Guid activityId)
        {
            var activity = await _unitOfWork.Activities.GetByIdAsync(activityId);
            if (activity is null || activity.UserId != userId)
                return;

            var commitment = await _unitOfWork.ActivityFinancialCommitments.GetByActivityIdAsync(activityId);
            if (commitment is null)
                return;

            await _unitOfWork.ActivityFinancialCommitments.RemoveAsync(commitment);
            await _unitOfWork.SaveChangesAsync();
            await PublishCommitmentChangedAsync(userId, activityId, new Dictionary<Guid, string>());
        }

        private async Task PublishCommitmentChangedAsync(Guid userId, Guid activityId, IReadOnlyDictionary<Guid, string> budgetLevelsBefore)
        {
            await _realtimePublisher.PublishCurrentDailyLimitUpdatedAsync(userId);
            await _realtimePublisher.PublishBudgetThresholdCrossingsAsync(userId, budgetLevelsBefore);
            await _realtimePublisher.PublishWeeklyActivitySyncedAsync(userId, activityId);
        }
    }
}