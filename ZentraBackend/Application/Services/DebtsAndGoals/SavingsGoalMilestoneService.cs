using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Application.Contracts.Repositories.Common;
using Application.Contracts.Services.DebtsAndGoals;
using Application.DTOs.DebtsAndGoals.Requests;
using Application.DTOs.DebtsAndGoals.Responses;
using Domain.Entities.DebtsAndGoals;
using Domain.ValueObjects.DebtsAndGoals.SavingsGoalMilestone;

namespace Application.Services.DebtsAndGoals
{
    public class SavingsGoalMilestoneService : ISavingsGoalMilestoneService
    {
        private readonly IUnitOfWork _unitOfWork;

        public SavingsGoalMilestoneService(IUnitOfWork unitOfWork)
        {
            _unitOfWork = unitOfWork;
        }

        public async Task<IReadOnlyList<SavingsGoalMilestoneResponse>> GetBySavingsGoalIdAsync(Guid userId, Guid savingsGoalId)
        {
            var goal = await _unitOfWork.SavingsGoals.GetByIdAsync(savingsGoalId);
            if (goal is null || goal.UserId != userId)
                return Array.Empty<SavingsGoalMilestoneResponse>();

            var milestones = await _unitOfWork.SavingsGoalMilestones.GetBySavingsGoalIdAsync(savingsGoalId);
            return milestones.OrderBy(m => m.TargetAmount.Value).Select(ToDto).ToList();
        }

        public async Task<SavingsGoalMilestoneResponse> AddMilestoneAsync(Guid userId, AddSavingsGoalMilestoneRequest request)
        {
            var goal = await _unitOfWork.SavingsGoals.GetByIdAsync(request.SavingsGoalId);
            if (goal is null || goal.UserId != userId)
                throw new InvalidOperationException("La meta de ahorro no existe o no pertenece al usuario.");

            var milestone = new SavingsGoalMilestone(
                goal.Id,
                new MilestoneName(request.MilestoneName),
                new MilestoneTargetAmount(request.TargetAmount)
            );

            await _unitOfWork.SavingsGoalMilestones.AddAsync(milestone);
            await _unitOfWork.SaveChangesAsync();

            return ToDto(milestone);
        }

        public async Task<SavingsGoalMilestoneResponse?> MarkAsReachedAsync(Guid userId, Guid milestoneId)
        {
            var milestone = await _unitOfWork.SavingsGoalMilestones.GetByIdAsync(milestoneId);
            if (milestone is null) return null;

            var goal = await _unitOfWork.SavingsGoals.GetByIdAsync(milestone.SavingsGoalId);
            if (goal is null || goal.UserId != userId)
                return null;

            milestone.MarkAsReached();
            _unitOfWork.SavingsGoalMilestones.Update(milestone);
            await _unitOfWork.SaveChangesAsync();

            return ToDto(milestone);
        }

        private static SavingsGoalMilestoneResponse ToDto(SavingsGoalMilestone entity) => new(
            entity.Id,
            entity.MilestoneName.Value,
            entity.TargetAmount.Value,
            entity.ReachedAt.HasValue,
            entity.ReachedAt
        );
    }
}