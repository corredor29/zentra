using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using Application.Contracts.Repositories.Common;
using Domain.Entities.Budgets;

namespace Application.Contracts.Repositories.Budgets
{
    public interface IPeriodIncomeSourceRepository : IRepository<PeriodIncomeSource>
    {
        Task<IReadOnlyList<PeriodIncomeSource>> GetByMonthlyPeriodIdAsync(Guid monthlyPeriodId);
    }
}