using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using Application.Contracts.Repositories.Common;
using Domain.Entities.Budgets;

namespace Application.Contracts.Repositories.Budgets
{
    public interface ICategoryBudgetRepository : IRepository<CategoryBudget>
    {
        Task<IReadOnlyList<CategoryBudget>> GetByMonthlyPeriodIdWithDetailsAsync(Guid monthlyPeriodId);
        Task<CategoryBudget?> GetByPeriodAndCategoryAsync(Guid monthlyPeriodId, Guid categoryId);
    }
}