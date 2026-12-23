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
    public class BudgetReallocationRepository : Repository<BudgetReallocation>, IBudgetReallocationRepository
    {
        public BudgetReallocationRepository(ZentraDbContext context) : base(context)
        {
        }

        public async Task<IReadOnlyList<BudgetReallocation>> GetByMonthlyPeriodIdAsync(Guid monthlyPeriodId)
        {
            return await _dbSet
                .AsNoTracking()
                .Include(r => r.FromCategoryBudget)
                .Include(r => r.ToCategoryBudget)
                .Where(r => r.FromCategoryBudget.MonthlyPeriodId == monthlyPeriodId ||
                            r.ToCategoryBudget.MonthlyPeriodId == monthlyPeriodId)
                .OrderByDescending(r => r.ReallocatedAt)
                .ToListAsync();
        }

        public async Task<decimal> GetNetReallocatedAmountForBudgetAsync(Guid categoryBudgetId)
        {
            var incoming = await _dbSet
                .AsNoTracking()
                .Where(r => r.ToCategoryBudgetId == categoryBudgetId)
                .ToListAsync();

            var outgoing = await _dbSet
                .AsNoTracking()
                .Where(r => r.FromCategoryBudgetId == categoryBudgetId)
                .ToListAsync();

            var totalIn = incoming.Sum(r => r.MovedAmount.Value);
            var totalOut = outgoing.Sum(r => r.MovedAmount.Value);

            return totalIn - totalOut;
        }
    }
}