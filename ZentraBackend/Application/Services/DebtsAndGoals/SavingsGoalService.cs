using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Application.Contracts.Repositories.Common;
using Application.Contracts.Services.DebtsAndGoals;
using Application.DTOs.DebtsAndGoals.Requests;
using Application.DTOs.DebtsAndGoals.Responses;
using Domain.Entities.DebtsAndGoals;
using Domain.ValueObjects.DebtsAndGoals.SavingsGoal;

namespace Application.Services.DebtsAndGoals
{
    public class SavingsGoalService : ISavingsGoalService
    {
        private readonly IUnitOfWork _unitOfWork;

        public SavingsGoalService(IUnitOfWork unitOfWork)
        {
            _unitOfWork = unitOfWork;
        }

        public async Task<IReadOnlyList<SavingsGoalResponse>> GetActiveByUserIdAsync(Guid userId)
        {
            var goals = await _unitOfWork.SavingsGoals.GetActiveByUserIdAsync(userId);
            var results = new List<SavingsGoalResponse>(goals.Count);

            foreach (var goal in goals.OrderBy(g => g.PriorityOrder.Value))
            {
                results.Add(await BuildGoalDtoAsync(goal));
            }

            return results;
        }

        public async Task<SavingsGoalResponse?> GetByIdAsync(Guid userId, Guid savingsGoalId)
        {
            var goal = await _unitOfWork.SavingsGoals.GetByIdAsync(savingsGoalId);
            if (goal is null || goal.UserId != userId)
                return null;

            return await BuildGoalDtoAsync(goal);
        }

        public async Task<SavingsGoalResponse> CreateAsync(Guid userId, CreateSavingsGoalRequest request)
        {
            var account = await _unitOfWork.FinancialAccounts.GetByIdAsync(request.HoldingAccountId);
            if (account is null || account.UserId != userId)
                throw new InvalidOperationException("La cuenta de ahorro seleccionada no existe o no pertenece al usuario.");

            var goal = new SavingsGoal(
                userId,
                account.Id,
                new GoalItemName(request.ItemName),
                new TotalTargetCost(request.TotalTargetCost),
                request.DesiredPurchaseDate,
                new PriorityOrder(request.PriorityOrder)
            );

            await _unitOfWork.SavingsGoals.AddAsync(goal);
            await _unitOfWork.SaveChangesAsync();

            var created = await _unitOfWork.SavingsGoals.GetByIdAsync(goal.Id);
            return await BuildGoalDtoAsync(created ?? goal);
        }

        public async Task MarkAsAchievedAsync(Guid userId, Guid savingsGoalId)
        {
            var goal = await _unitOfWork.SavingsGoals.GetByIdAsync(savingsGoalId);
            if (goal is null || goal.UserId != userId)
                return;

            goal.MarkAsAchieved();
            _unitOfWork.SavingsGoals.Update(goal);
            await _unitOfWork.SaveChangesAsync();
        }

        private async Task<SavingsGoalResponse> BuildGoalDtoAsync(SavingsGoal goal)
        {
            var account = goal.HoldingAccount ?? await _unitOfWork.FinancialAccounts.GetByIdAsync(goal.HoldingAccountId);
            var currentSaved = await _unitOfWork.TransactionGoalDeposits.GetTotalSavedForGoalAsync(goal.Id);
            var remaining = Math.Max(0m, goal.TotalTargetCost.Value - currentSaved);
            var progress = goal.TotalTargetCost.Value > 0
                ? Math.Min(100m, Math.Round((currentSaved / goal.TotalTargetCost.Value) * 100m, 2))
                : 0m;

            var milestones = await _unitOfWork.SavingsGoalMilestones.GetBySavingsGoalIdAsync(goal.Id);
            var milestoneDtos = milestones
                .OrderBy(m => m.TargetAmount.Value)
                .Select(m => new SavingsGoalMilestoneResponse(
                    m.Id,
                    m.MilestoneName.Value,
                    m.TargetAmount.Value,
                    m.ReachedAt.HasValue,
                    m.ReachedAt
                ))
                .ToList();

            return new SavingsGoalResponse(
                goal.Id,
                goal.ItemName.Value,
                account?.Name.Value ?? string.Empty,
                goal.TotalTargetCost.Value,
                currentSaved,
                remaining,
                progress,
                goal.DesiredPurchaseDate,
                goal.PriorityOrder.Value,
                goal.IsAchieved,
                milestoneDtos
            );
        }
    }
}