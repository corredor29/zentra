using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using Application.DTOs.Catalogs.Responses;

namespace Application.Contracts.Services.Catalogs
{
    public interface ICategoryGroupService
    {
        Task<IReadOnlyList<CategoryGroupResponse>> GetAllAsync();
        Task<IReadOnlyList<CategoryGroupResponse>> GetCuttableGroupsAsync();
        Task<CategoryGroupResponse?> GetByIdAsync(Guid id);
    }
}