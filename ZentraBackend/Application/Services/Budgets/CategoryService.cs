using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Application.Budgets;
using Application.Contracts.Repositories.Common;
using Application.Contracts.Services.Budgets;
using Application.DTOs.Budgets.Requests;
using Domain.Entities.Budgets;
using Domain.ValueObjects.Budgets.Category;

namespace Application.Services.Budgets
{
    public class CategoryService : ICategoryService
    {
        private readonly IUnitOfWork _unitOfWork;

        public CategoryService(IUnitOfWork unitOfWork)
        {
            _unitOfWork = unitOfWork;
        }

        public async Task<IReadOnlyList<Category>> GetActiveByUserIdAsync(Guid userId)
        {
            var existing = await _unitOfWork.Categories.GetActiveByUserIdAsync(userId);
            if (existing.Count > 0)
                return existing;

            await EnsureDefaultCategoriesAsync(userId);
            return await _unitOfWork.Categories.GetActiveByUserIdAsync(userId);
        }

        public async Task<Category?> GetByIdAsync(Guid userId, Guid categoryId)
        {
            var category = await _unitOfWork.Categories.GetByIdAsync(categoryId);
            if (category is null || category.UserId != userId)
                return null;

            return category;
        }

        public async Task<Category> CreateAsync(Guid userId, CreateCategoryRequest request)
        {
            var nameVo = new CategoryName(request.Name);

            if (await _unitOfWork.Categories.ExistsByNameAsync(userId, nameVo.Value))
                throw new InvalidOperationException($"Ya existe una categoría con el nombre '{nameVo.Value}'.");

            var group = await _unitOfWork.CategoryGroups.GetByIdAsync(request.CategoryGroupId)
                ?? throw new InvalidOperationException("El grupo de categoría especificado no existe.");

            var category = new Category(
                userId,
                group.Id,
                nameVo,
                new ColorHex(request.ColorHex),
                new IconName(request.IconName)
            );

            await _unitOfWork.Categories.AddAsync(category);
            await _unitOfWork.SaveChangesAsync();

            return category;
        }

        public async Task DeactivateAsync(Guid userId, Guid categoryId)
        {
            var category = await _unitOfWork.Categories.GetByIdAsync(categoryId);
            if (category is null || category.UserId != userId)
                return;

            category.Deactivate();
            _unitOfWork.Categories.Update(category);
            await _unitOfWork.SaveChangesAsync();
        }

        private async Task EnsureDefaultCategoriesAsync(Guid userId)
        {
            var groups = await _unitOfWork.CategoryGroups.GetAllAsync();
            var groupByName = groups.ToDictionary(g => g.Name.Value, g => g.Id);

            foreach (var spec in DefaultExpenseCategories.All)
            {
                if (!groupByName.TryGetValue(spec.GroupName, out var groupId))
                    continue;

                if (await _unitOfWork.Categories.ExistsByNameAsync(userId, spec.Name))
                    continue;

                await _unitOfWork.Categories.AddAsync(new Category(
                    userId,
                    groupId,
                    new CategoryName(spec.Name),
                    new ColorHex(spec.ColorHex),
                    new IconName(spec.IconName)));
            }

            await _unitOfWork.SaveChangesAsync();
        }
    }
}