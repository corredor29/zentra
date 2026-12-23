using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using Application.Contracts.Repositories.Common;
using Domain.Entities.Budgets;

namespace Application.Contracts.Repositories.Budgets
{
    public interface IDailySpendingSnapshotRepository : IRepository<DailySpendingSnapshot>
    {
        Task<DailySpendingSnapshot?> GetByDateAsync(Guid monthlyPeriodId, DateOnly snapshotDate);
        Task<IReadOnlyList<DailySpendingSnapshot>> GetByMonthlyPeriodIdAsync(Guid monthlyPeriodId);
    }
}