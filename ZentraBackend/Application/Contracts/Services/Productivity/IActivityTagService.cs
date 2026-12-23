using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using Application.DTOs.Productivity.Responses;

namespace Application.Contracts.Services.Productivity
{
    public interface IActivityTagService
    {
        Task<IReadOnlyList<ActivityTagResponse>> GetByUserIdAsync(Guid userId);
        Task<(ActivityTagResponse Tag, bool Created)> CreateOrGetByNameAsync(Guid userId, string name, string colorHex = "#6366F1");
        Task DeleteAsync(Guid userId, Guid tagId);
    }
}