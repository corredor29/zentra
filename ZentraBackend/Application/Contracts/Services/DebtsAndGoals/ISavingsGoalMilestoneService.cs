using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using Application.DTOs.DebtsAndGoals.Requests;
using Application.DTOs.DebtsAndGoals.Responses;

namespace Application.Contracts.Services.DebtsAndGoals
{
    public interface ISavingsGoalMilestoneService
    {
        Task<IReadOnlyList<SavingsGoalMilestoneResponse>> GetBySavingsGoalIdAsync(Guid userId, Guid savingsGoalId);
        Task<SavingsGoalMilestoneResponse> AddMilestoneAsync(Guid userId, AddSavingsGoalMilestoneRequest request);
        Task<SavingsGoalMilestoneResponse?> MarkAsReachedAsync(Guid userId, Guid milestoneId);
    }
}