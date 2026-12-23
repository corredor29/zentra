using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using Application.Contracts.Repositories.Common;
using Domain.Entities.Productivity;

namespace Application.Contracts.Repositories.Productivity
{
    public interface IActivityRepository : IRepository<Activity>
    {
        Task<IReadOnlyList<Activity>> GetBacklogByUserIdAsync(Guid userId);
        Task<IReadOnlyList<Activity>> GetScheduledForWeekAsync(Guid userId, DateOnly weekMondayDate);
    }
}