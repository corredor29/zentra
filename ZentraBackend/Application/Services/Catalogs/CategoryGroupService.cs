using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Application.Contracts.Repositories.Common;
using Application.Contracts.Services.Catalogs;
using Application.DTOs.Catalogs.Responses;
using Domain.Entities.Catalogs;

namespace Application.Services.Catalogs
{
    public class CategoryGroupService : ICategoryGroupService
    {
        private readonly IUnitOfWork _unitOfWork;

        public CategoryGroupService(IUnitOfWork unitOfWork)
        {
            _unitOfWork = unitOfWork;
        }

        public async Task<IReadOnlyList<CategoryGroupResponse>> GetAllAsync()
        {
            var groups = await _unitOfWork.CategoryGroups.GetAllAsync();
            return groups.Select(ToDto).ToList();
        }

        public async Task<IReadOnlyList<CategoryGroupResponse>> GetCuttableGroupsAsync()
        {
            var groups = await _unitOfWork.CategoryGroups.GetCuttableGroupsAsync();
            return groups.Select(ToDto).ToList();
        }

        public async Task<CategoryGroupResponse?> GetByIdAsync(Guid id)
        {
            var group = await _unitOfWork.CategoryGroups.GetByIdAsync(id);
            return group is null ? null : ToDto(group);
        }

        private static CategoryGroupResponse ToDto(CategoryGroup entity) => new(
            entity.Id,
            entity.Name.Value,
            entity.SuggestedIncomePercentage.Value,
            entity.IsCuttableInSimulator
        );
    }
}