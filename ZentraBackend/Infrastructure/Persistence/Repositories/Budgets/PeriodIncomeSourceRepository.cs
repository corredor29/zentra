using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Application.Contracts.Repositories.Budgets;
using Domain.Entities.Budgets;
using Infrastructure.Persistence.Repositories.Common;
using Microsoft.EntityFrameworkCore;

namespace Infrastructure.Persistence.Repositories.Budgets
{
    public class PeriodIncomeSourceRepository : Repository<PeriodIncomeSource>, IPeriodIncomeSourceRepository
    {
        public PeriodIncomeSourceRepository(ZentraDbContext context) : base(context)
        {
        }

        public async Task<IReadOnlyList<PeriodIncomeSource>> GetByMonthlyPeriodIdAsync(Guid monthlyPeriodId)
        {
            return await _dbSet
                .AsNoTracking()
                .Include(i => i.TargetAccount)
                .Where(i => i.MonthlyPeriodId == monthlyPeriodId)
                .ToListAsync();
        }
    }
}