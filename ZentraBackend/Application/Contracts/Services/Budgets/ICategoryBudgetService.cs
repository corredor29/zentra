using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using Application.DTOs.Budgets.Requests;
using Application.DTOs.Budgets.Responses;
using Domain.Exceptions;

namespace Application.Contracts.Services.Budgets
{
    public interface ICategoryBudgetService
    {
        Task<IReadOnlyList<CategoryBudgetStatusResponse>> GetStatusesByPeriodAsync(Guid userId, Guid monthlyPeriodId);
        Task<CategoryBudgetStatusResponse?> GetStatusByIdAsync(Guid userId, Guid categoryBudgetId);
        Task<BudgetOverdraftException?> FindOverdraftAsync(Guid monthlyPeriodId, Guid categoryId, decimal amount);
        Task<CategoryBudgetStatusResponse> UpsertAsync(Guid userId, UpsertCategoryBudgetRequest request);
    }
}