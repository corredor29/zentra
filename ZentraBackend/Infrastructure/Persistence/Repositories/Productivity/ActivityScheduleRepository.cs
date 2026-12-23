using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Application.Contracts.Repositories.Productivity;
using Domain.Entities.Productivity;
using Microsoft.EntityFrameworkCore;

namespace Infrastructure.Persistence.Repositories.Productivity
{
    public class ActivityScheduleRepository : IActivityScheduleRepository
    {
        private readonly ZentraDbContext _context;

        public ActivityScheduleRepository(ZentraDbContext context)
        {
            _context = context;
        }

        public async Task<ActivitySchedule?> GetByActivityIdAsync(Guid activityId)
        {
            return await _context.ActivitySchedules
                .FirstOrDefaultAsync(s => s.ActivityId == activityId);
        }

        public async Task<IReadOnlyList<ActivitySchedule>> GetByWeekAsync(Guid userId, DateOnly weekMondayDate)
        {
            return await _context.ActivitySchedules
                .AsNoTracking()
                .Include(s => s.Activity)
                .Where(s => s.Activity.UserId == userId && s.WeekMondayDate == weekMondayDate)
                .ToListAsync();
        }

        public async Task AddAsync(ActivitySchedule schedule)
        {
            await _context.ActivitySchedules.AddAsync(schedule);
        }

        public Task UpdateAsync(ActivitySchedule schedule)
        {
            _context.ActivitySchedules.Update(schedule);
            return Task.CompletedTask;
        }

        public Task RemoveAsync(ActivitySchedule schedule)
        {
            _context.ActivitySchedules.Remove(schedule);
            return Task.CompletedTask;
        }
    }
}