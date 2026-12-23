using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using Application.DTOs.Budgets.Requests;
using Domain.Entities.Budgets;

namespace Application.Contracts.Services.Budgets
{
    public interface ICategoryService
    {
        Task<IReadOnlyList<Category>> GetActiveByUserIdAsync(Guid userId);
        Task<Category?> GetByIdAsync(Guid userId, Guid categoryId);
        Task<Category> CreateAsync(Guid userId, CreateCategoryRequest request);
        Task DeactivateAsync(Guid userId, Guid categoryId);
    }
}