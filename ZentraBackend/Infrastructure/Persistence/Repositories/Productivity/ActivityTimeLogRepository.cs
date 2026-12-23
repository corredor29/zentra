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
    public class ActivityTimeLogRepository : Repository<ActivityTimeLog>, IActivityTimeLogRepository
    {
        public ActivityTimeLogRepository(ZentraDbContext context) : base(context)
        {
        }

        public async Task<IReadOnlyList<ActivityTimeLog>> GetByActivityIdAsync(Guid activityId)
        {
            return await _dbSet
                .AsNoTracking()
                .Where(l => l.ActivityId == activityId)
                .OrderByDescending(l => l.StartedAt)
                .ToListAsync();
        }

        public async Task<int> GetTotalLoggedMinutesByActivityAsync(Guid activityId)
        {
            var logs = await _dbSet
                .AsNoTracking()
                .Where(l => l.ActivityId == activityId)
                .ToListAsync();

            return logs.Sum(l => l.ActualMinutes.Value);
        }
    }
}