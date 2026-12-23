using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Application.Contracts.Repositories.Productivity;
using Domain.Entities.Productivity;
using Infrastructure.Persistence.Repositories.Common;
using Microsoft.EntityFrameworkCore;

namespace Infrastructure.Persistence.Repositories.Productivity
{
    public class ActivitySubtaskRepository : Repository<ActivitySubtask>, IActivitySubtaskRepository
    {
        public ActivitySubtaskRepository(ZentraDbContext context) : base(context)
        {
        }

        public async Task<IReadOnlyList<ActivitySubtask>> GetByActivityIdAsync(Guid activityId)
        {
            return await _dbSet
                .AsNoTracking()
                .Where(s => s.ActivityId == activityId)
                .ToListAsync();
        }

        public async Task AddRangeAsync(IEnumerable<ActivitySubtask> subtasks)
        {
            await _dbSet.AddRangeAsync(subtasks);
        }
    }
}