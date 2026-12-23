using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Application.Contracts.Repositories.Budgets;
using Domain.Entities.Budgets;
using Domain.ValueObjects.Budgets.MonthlyPeriod;
using Infrastructure.Persistence.Repositories.Common;
using Microsoft.EntityFrameworkCore;

namespace Infrastructure.Persistence.Repositories.Budgets
{
    public class MonthlyPeriodRepository : Repository<MonthlyPeriod>, IMonthlyPeriodRepository
    {
        public MonthlyPeriodRepository(ZentraDbContext context) : base(context)
        {
        }

        public async Task LockAsync(Guid monthlyPeriodId)
        {
            await _context.Database.ExecuteSqlAsync(
                $"SELECT 1 FROM monthly_periods WHERE id = {monthlyPeriodId} FOR UPDATE");
        }

        public async Task<MonthlyPeriod?> GetByYearAndMonthAsync(Guid userId, int year, int month)
        {
            var yearVo = new PeriodYear(year);
            var monthVo = new PeriodMonth(month);

            return await _dbSet.FirstOrDefaultAsync(p =>
                p.UserId == userId && p.Year == yearVo && p.Month == monthVo);
        }

        public async Task<IReadOnlyList<MonthlyPeriod>> GetByUserIdAsync(Guid userId)
        {
            return await _dbSet
                .AsNoTracking()
                .Where(p => p.UserId == userId)
                .OrderByDescending(p => p.CreatedAt)
                .ToListAsync();
        }
    }
}