using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using Application.Contracts.Repositories.Common;
using Domain.Entities.Budgets;

namespace Application.Contracts.Repositories.Budgets
{
    public interface IMonthlyPeriodRepository : IRepository<MonthlyPeriod>
    {
        Task<MonthlyPeriod?> GetByYearAndMonthAsync(Guid userId, int year, int month);
        Task<IReadOnlyList<MonthlyPeriod>> GetByUserIdAsync(Guid userId);
    }
}