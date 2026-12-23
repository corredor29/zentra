using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using Domain.Entities.Productivity;

namespace Application.Contracts.Services.Productivity
{
    public interface IActivityTimeLogService
    {
        Task<IReadOnlyList<ActivityTimeLog>> GetByActivityIdAsync(Guid userId, Guid activityId);
        Task<int> GetTotalLoggedMinutesAsync(Guid userId, Guid activityId);
        Task<ActivityTimeLog> LogSessionAsync(Guid userId, Guid activityId, DateTimeOffset startedAt, DateTimeOffset endedAt);
    }
}