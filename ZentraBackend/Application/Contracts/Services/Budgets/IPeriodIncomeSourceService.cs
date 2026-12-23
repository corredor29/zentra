using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using Application.DTOs.Budgets.Requests;
using Domain.Entities.Budgets;

namespace Application.Contracts.Services.Budgets
{
    public interface IPeriodIncomeSourceService
    {
        Task<IReadOnlyList<PeriodIncomeSource>> GetByMonthlyPeriodIdAsync(Guid userId, Guid monthlyPeriodId);
        Task<PeriodIncomeSource> AddAsync(Guid userId, AddPeriodIncomeSourceRequest request);
        Task ConfirmIncomeAsync(Guid userId, Guid incomeSourceId);
    }
}