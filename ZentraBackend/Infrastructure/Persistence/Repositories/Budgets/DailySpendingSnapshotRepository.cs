using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Application.Contracts.Repositories.Budgets;
using Domain.Entities.Budgets;
using Infrastructure.Persistence.Repositories.Common;
using Microsoft.EntityFrameworkCore;

namespace Infrastructure.Persistence.Repositories.Budgets
{
    public class DailySpendingSnapshotRepository : Repository<DailySpendingSnapshot>, IDailySpendingSnapshotRepository
    {
        public DailySpendingSnapshotRepository(ZentraDbContext context) : base(context)
        {
        }

        public async Task<DailySpendingSnapshot?> GetByDateAsync(Guid monthlyPeriodId, DateOnly snapshotDate)
        {
            return await _dbSet.FirstOrDefaultAsync(s =>
                s.MonthlyPeriodId == monthlyPeriodId && s.SnapshotDate == snapshotDate);
        }

        public async Task<IReadOnlyList<DailySpendingSnapshot>> GetByMonthlyPeriodIdAsync(Guid monthlyPeriodId)
        {
            return await _dbSet
                .AsNoTracking()
                .Where(s => s.MonthlyPeriodId == monthlyPeriodId)
                .OrderBy(s => s.SnapshotDate)
                .ToListAsync();
        }
    }
}