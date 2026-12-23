using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using Application.Contracts.Repositories.Common;
using Domain.Entities.Budgets;

namespace Application.Contracts.Repositories.Budgets
{
    public interface IDailySpendingSnapshotRepository : IRepository<DailySpendingSnapshot>
    {
        Task UpsertAsync(DailySpendingSnapshot snapshot);
        Task<IReadOnlyList<DailySpendingSnapshot>> GetByMonthlyPeriodIdAsync(Guid monthlyPeriodId);
    }
}