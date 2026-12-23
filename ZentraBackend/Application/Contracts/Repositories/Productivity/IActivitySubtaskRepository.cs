using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using Application.Contracts.Repositories.Common;
using Domain.Entities.Productivity;

namespace Application.Contracts.Repositories.Productivity
{
    public interface IActivitySubtaskRepository : IRepository<ActivitySubtask>
    {
        Task<IReadOnlyList<ActivitySubtask>> GetByActivityIdAsync(Guid activityId);
        Task AddRangeAsync(IEnumerable<ActivitySubtask> subtasks);
    }
}