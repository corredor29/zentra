using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using Application.DTOs.Productivity.Responses;

namespace Application.Contracts.Services.Productivity
{
    public interface IActivityTagAssignmentService
    {
        Task<IReadOnlyList<ActivityTagResponse>> GetTagsByActivityIdAsync(Guid userId, Guid activityId);
        Task AssignTagsToActivityAsync(Guid userId, Guid activityId, IReadOnlyList<Guid> tagIds);
    }
}