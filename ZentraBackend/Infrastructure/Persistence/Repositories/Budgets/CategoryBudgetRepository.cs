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
    public class CategoryBudgetRepository : Repository<CategoryBudget>, ICategoryBudgetRepository
    {
        public CategoryBudgetRepository(ZentraDbContext context) : base(context)
        {
        }

        public override async Task<CategoryBudget?> GetByIdAsync(Guid id)
        {
            return await _dbSet
                .Include(cb => cb.Category)
                .FirstOrDefaultAsync(cb => cb.Id == id);
        }

        public async Task<IReadOnlyList<CategoryBudget>> GetByMonthlyPeriodIdWithDetailsAsync(Guid monthlyPeriodId)
        {
            return await _dbSet
                .AsNoTracking()
                .Include(cb => cb.Category)
                .Where(cb => cb.MonthlyPeriodId == monthlyPeriodId)
                .ToListAsync();
        }

        public async Task<CategoryBudget?> GetByPeriodAndCategoryAsync(Guid monthlyPeriodId, Guid categoryId)
        {
            return await _dbSet
                .Include(cb => cb.Category)
                .FirstOrDefaultAsync(cb =>
                    cb.MonthlyPeriodId == monthlyPeriodId && cb.CategoryId == categoryId);
        }
    }
}