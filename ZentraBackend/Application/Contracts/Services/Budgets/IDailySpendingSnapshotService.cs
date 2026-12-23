using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using Application.DTOs.Budgets.Responses;

namespace Application.Contracts.Services.Budgets
{
    public interface IDailySpendingSnapshotService
    {
        Task<DailySafeToSpendResponse> CalculateAndSaveTodaySnapshotAsync(Guid userId, Guid monthlyPeriodId);
        Task<IReadOnlyList<DailySafeToSpendResponse>> GetHistoryByPeriodAsync(Guid userId, Guid monthlyPeriodId);
    }
}