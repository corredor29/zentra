using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using Application.DTOs.DebtsAndGoals.Requests;
using Application.DTOs.DebtsAndGoals.Responses;

namespace Application.Contracts.Services.DebtsAndGoals
{
    public interface ISavingsGoalService
    {
        Task<IReadOnlyList<SavingsGoalResponse>> GetActiveByUserIdAsync(Guid userId);
        Task<SavingsGoalResponse?> GetByIdAsync(Guid userId, Guid savingsGoalId);
        Task<SavingsGoalResponse> CreateAsync(Guid userId, CreateSavingsGoalRequest request);
        Task MarkAsAchievedAsync(Guid userId, Guid savingsGoalId);
    }
}