using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using Application.Contracts.Repositories.Common;
using Domain.Entities.Budgets;

namespace Application.Contracts.Repositories.Budgets
{
    public interface IBudgetReallocationRepository : IRepository<BudgetReallocation>
    {
        Task<IReadOnlyList<BudgetReallocation>> GetByMonthlyPeriodIdAsync(Guid monthlyPeriodId);
        Task<decimal> GetNetReallocatedAmountForBudgetAsync(Guid categoryBudgetId);
    }
}