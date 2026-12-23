using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using Application.Contracts.Repositories.Common;
using Application.Contracts.Services.Transactions;
using Domain.Entities.Transactions;

namespace Application.Services.Transactions
{
    public class TransactionGoalDepositService : ITransactionGoalDepositService
    {
        private readonly IUnitOfWork _unitOfWork;

        public TransactionGoalDepositService(IUnitOfWork unitOfWork)
        {
            _unitOfWork = unitOfWork;
        }

        public async Task<IReadOnlyList<TransactionGoalDeposit>> GetBySavingsGoalIdAsync(
            Guid userId,
            Guid savingsGoalId)
        {
            var goal = await _unitOfWork.SavingsGoals.GetByIdAsync(savingsGoalId);
            if (goal is null || goal.UserId != userId)
                return Array.Empty<TransactionGoalDeposit>();

            return await _unitOfWork.TransactionGoalDeposits.GetBySavingsGoalIdAsync(savingsGoalId);
        }

        public async Task<decimal> GetTotalSavedForGoalAsync(Guid userId, Guid savingsGoalId)
        {
            var goal = await _unitOfWork.SavingsGoals.GetByIdAsync(savingsGoalId);
            if (goal is null || goal.UserId != userId)
                return 0m;

            return await _unitOfWork.TransactionGoalDeposits.GetTotalSavedForGoalAsync(savingsGoalId);
        }

        public async Task<TransactionGoalDeposit> LinkTransactionToGoalAsync(Guid transactionId, Guid savingsGoalId)
        {
            var goal = await _unitOfWork.SavingsGoals.GetByIdAsync(savingsGoalId)
                ?? throw new InvalidOperationException("La meta de ahorro especificada no existe.");

            var deposit = new TransactionGoalDeposit(transactionId, savingsGoalId);
            await _unitOfWork.TransactionGoalDeposits.AddAsync(deposit);
            await _unitOfWork.SaveChangesAsync();

            var totalSaved = await _unitOfWork.TransactionGoalDeposits.GetTotalSavedForGoalAsync(savingsGoalId);

            var milestones = await _unitOfWork.SavingsGoalMilestones.GetBySavingsGoalIdAsync(savingsGoalId);
            foreach (var milestone in milestones)
            {
                if (!milestone.ReachedAt.HasValue && totalSaved >= milestone.TargetAmount.Value)
                {
                    milestone.MarkAsReached();
                    _unitOfWork.SavingsGoalMilestones.Update(milestone);
                }
            }

            if (!goal.IsAchieved && totalSaved >= goal.TotalTargetCost.Value)
            {
                goal.MarkAsAchieved();
                _unitOfWork.SavingsGoals.Update(goal);
            }

            await _unitOfWork.SaveChangesAsync();
            return deposit;
        }
    }
}