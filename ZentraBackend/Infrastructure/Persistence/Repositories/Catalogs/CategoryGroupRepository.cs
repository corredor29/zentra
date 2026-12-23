using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Application.Contracts.Repositories.Catalogs;
using Domain.Entities.Catalogs;
using Infrastructure.Persistence.Repositories.Common;
using Microsoft.EntityFrameworkCore;

namespace Infrastructure.Persistence.Repositories.Catalogs
{
    public class CategoryGroupRepository : Repository<CategoryGroup>, ICategoryGroupRepository
    {
        public CategoryGroupRepository(ZentraDbContext context) : base(context)
        {
        }

        public async Task<IReadOnlyList<CategoryGroup>> GetCuttableGroupsAsync()
        {
            return await _dbSet
                .AsNoTracking()
                .Where(g => g.IsCuttableInSimulator)
                .ToListAsync();
        }
    }
}