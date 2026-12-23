using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using Application.DTOs.Productivity.Responses;

namespace Application.Contracts.Services.Productivity
{
    public interface IActivitySubtaskService
    {
        Task<IReadOnlyList<SubtaskResponse>> GetByActivityIdAsync(Guid userId, Guid activityId);
        Task<SubtaskResponse> AddSubtaskAsync(Guid userId, Guid activityId, string description, int stepOrder);
        Task<SubtaskResponse?> ToggleDoneAsync(Guid userId, Guid subtaskId);
    }
}