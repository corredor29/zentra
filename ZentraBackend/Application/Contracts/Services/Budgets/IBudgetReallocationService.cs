using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using Application.DTOs.Budgets.Requests;
using Domain.Entities.Budgets;

namespace Application.Contracts.Services.Budgets
{
    public interface IBudgetReallocationService
    {
        Task<IReadOnlyList<BudgetReallocation>> GetByMonthlyPeriodIdAsync(Guid userId, Guid monthlyPeriodId);
        Task<BudgetReallocation> ReallocateAsync(Guid userId, ReallocateBudgetRequest request);
    }
}