using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Application.Contracts.Repositories.Budgets;
using Domain.Entities.Budgets;
using Domain.ValueObjects.Budgets.Category;
using Infrastructure.Persistence.Repositories.Common;
using Microsoft.EntityFrameworkCore;

namespace Infrastructure.Persistence.Repositories.Budgets
{
    public class CategoryRepository : Repository<Category>, ICategoryRepository
    {
        public CategoryRepository(ZentraDbContext context) : base(context)
        {
        }

        public async Task<IReadOnlyList<Category>> GetActiveByUserIdAsync(Guid userId)
        {
            return await _dbSet
                .AsNoTracking()
                .Include(c => c.CategoryGroup)
                .Where(c => c.UserId == userId && c.IsActive)
                .ToListAsync();
        }

        public async Task<bool> ExistsByNameAsync(Guid userId, string categoryName)
        {
            var nameVo = new CategoryName(categoryName);
            return await _dbSet.AnyAsync(c => c.UserId == userId && c.Name == nameVo);
        }
    }
}