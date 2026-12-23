using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using Application.DTOs.Productivity.Requests;
using Application.DTOs.Productivity.Responses;

namespace Application.Contracts.Services.Productivity
{
    public interface IActivityService
    {
        Task<ActivityItemResponse?> GetByIdAsync(Guid userId, Guid activityId);
        Task<IReadOnlyList<ActivityItemResponse>> GetBacklogByUserIdAsync(Guid userId);
        Task<ActivityItemResponse> CreateAsync(Guid userId, CreateActivityRequest request);
        Task<ActivityItemResponse> CompleteAsync(Guid userId, CompleteActivityRequest request);
        Task DeleteAsync(Guid userId, Guid activityId);
    }
}