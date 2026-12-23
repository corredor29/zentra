using System;
using System.Threading.Tasks;
using Application.DTOs.Budgets.Requests;
using Application.DTOs.Budgets.Responses;

namespace Application.Contracts.Services.Budgets
{
    public interface IMonthlyPeriodService
    {
        Task<(MonthlyPeriodDashboardResponse Period, bool Created)> OpenOrGetAsync(Guid userId, OpenMonthlyPeriodRequest request);
        Task<MonthlyPeriodDashboardResponse?> GetDashboardByYearAndMonthAsync(Guid userId, int year, int month);
        Task ClosePeriodAsync(Guid userId, Guid monthlyPeriodId);
        Task ReopenPeriodAsync(Guid userId, Guid monthlyPeriodId);
    }
}