using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using Domain.Entities.Productivity;

namespace Application.Contracts.Repositories.Productivity
{
    public interface IActivityTagAssignmentRepository
    {
        Task<IReadOnlyList<ActivityTagAssignment>> GetByActivityIdAsync(Guid activityId);
        Task AddRangeAsync(IEnumerable<ActivityTagAssignment> assignments);
        Task RemoveByActivityIdAsync(Guid activityId);
    }
}