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

        // Varias peticiones simultáneas calculan la foto del mismo día: leer y luego insertar chocaría con el índice único
        public async Task UpsertAsync(DailySpendingSnapshot snapshot)
        {
            await _context.Database.ExecuteSqlAsync($"""
                INSERT INTO daily_spending_snapshots
                    (id, monthly_period_id, snapshot_date, calculated_daily_limit, actual_spent_that_day, committed_in_planner)
                VALUES
                    ({snapshot.Id}, {snapshot.MonthlyPeriodId}, {snapshot.SnapshotDate}, {snapshot.CalculatedDailyLimit.Value},
                     {snapshot.ActualSpentThatDay.Value}, {snapshot.CommittedInPlanner.Value})
                ON CONFLICT (monthly_period_id, snapshot_date) DO UPDATE SET
                    calculated_daily_limit = EXCLUDED.calculated_daily_limit,
                    actual_spent_that_day = EXCLUDED.actual_spent_that_day,
                    committed_in_planner = EXCLUDED.committed_in_planner
                """);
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