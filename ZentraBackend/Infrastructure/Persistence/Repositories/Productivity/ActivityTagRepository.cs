using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Application.Contracts.Repositories.Productivity;
using Domain.Entities.Productivity;
using Domain.ValueObjects.Productivity.ActivityTag;
using Infrastructure.Persistence.Repositories.Common;
using Microsoft.EntityFrameworkCore;

namespace Infrastructure.Persistence.Repositories.Productivity
{
    public class ActivityTagRepository : Repository<ActivityTag>, IActivityTagRepository
    {
        public ActivityTagRepository(ZentraDbContext context) : base(context)
        {
        }

        public async Task<IReadOnlyList<ActivityTag>> GetByUserIdAsync(Guid userId)
        {
            return await _dbSet
                .AsNoTracking()
                .Where(t => t.UserId == userId)
                .ToListAsync();
        }

        public async Task<bool> ExistsByNameAsync(Guid userId, string tagName)
        {
            var nameVo = new TagName(tagName);
            return await _dbSet.AnyAsync(t => t.UserId == userId && t.Name == nameVo);
        }
    }
}