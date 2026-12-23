using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using Application.Contracts.Repositories.Common;
using Domain.Entities.Productivity;

namespace Application.Contracts.Repositories.Productivity
{
    public interface IActivityTimeLogRepository : IRepository<ActivityTimeLog>
    {
        Task<IReadOnlyList<ActivityTimeLog>> GetByActivityIdAsync(Guid activityId);
        Task<int> GetTotalLoggedMinutesByActivityAsync(Guid activityId);
    }
}