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
    public class ActivityRepository : Repository<Activity>, IActivityRepository
    {
        public ActivityRepository(ZentraDbContext context) : base(context)
        {
        }

        public async Task<IReadOnlyList<Activity>> GetBacklogByUserIdAsync(Guid userId)
        {
            var scheduledActivityIds = await _context.ActivitySchedules
                .AsNoTracking()
                .Select(s => s.ActivityId)
                .ToListAsync();

            return await _dbSet
                .AsNoTracking()
                .Where(a => a.UserId == userId &&
                            !a.IsCompleted &&
                            !scheduledActivityIds.Contains(a.Id))
                .OrderByDescending(a => a.CreatedAt)
                .ToListAsync();
        }

        public async Task<IReadOnlyList<Activity>> GetScheduledForWeekAsync(Guid userId, DateOnly weekMondayDate)
        {
            var scheduledIdsForWeek = await _context.ActivitySchedules
                .AsNoTracking()
                .Where(s => s.WeekMondayDate == weekMondayDate)
                .Select(s => s.ActivityId)
                .ToListAsync();

            return await _dbSet
                .AsNoTracking()
                .Where(a => a.UserId == userId && scheduledIdsForWeek.Contains(a.Id))
                .ToListAsync();
        }
    }
}