using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using Application.DTOs.DebtsAndGoals.Requests;
using Application.DTOs.DebtsAndGoals.Responses;

namespace Application.Contracts.Services.DebtsAndGoals
{
    public interface IDebtService
    {
        Task<IReadOnlyList<DebtSummaryResponse>> GetActiveByUserIdAsync(Guid userId);
        Task<DebtSummaryResponse?> GetByIdAsync(Guid userId, Guid debtId);
        Task<DebtSummaryResponse> CreateWithScheduleAsync(Guid userId, CreateDebtRequest request);
        Task MarkAsSettledAsync(Guid userId, Guid debtId);
    }
}