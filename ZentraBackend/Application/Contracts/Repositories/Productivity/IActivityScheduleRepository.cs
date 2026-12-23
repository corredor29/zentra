using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using Domain.Entities.Productivity;

namespace Application.Contracts.Repositories.Productivity
{
    public interface IActivityScheduleRepository
    {
        Task<ActivitySchedule?> GetByActivityIdAsync(Guid activityId);
        Task<IReadOnlyList<ActivitySchedule>> GetByWeekAsync(Guid userId, DateOnly weekMondayDate);
        Task AddAsync(ActivitySchedule schedule);
        Task UpdateAsync(ActivitySchedule schedule);
        Task RemoveAsync(ActivitySchedule schedule);
    }
}