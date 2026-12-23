using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Application.Contracts.Repositories.DebtsAndGoals;
using Domain.Entities.DebtsAndGoals;
using Infrastructure.Persistence.Repositories.Common;
using Microsoft.EntityFrameworkCore;

namespace Infrastructure.Persistence.Repositories.DebtsAndGoals
{
    public class DebtInstallmentRepository : Repository<DebtInstallment>, IDebtInstallmentRepository
    {
        public DebtInstallmentRepository(ZentraDbContext context) : base(context)
        {
        }

        public async Task<IReadOnlyList<DebtInstallment>> GetByDebtIdAsync(Guid debtId)
        {
            return await _dbSet
                .AsNoTracking()
                .Where(i => i.DebtId == debtId)
                .OrderBy(i => i.DueDate)
                .ToListAsync();
        }

        public async Task<IReadOnlyList<DebtInstallment>> GetUnpaidByMonthAsync(Guid userId, int year, int month)
        {
            return await _dbSet
                .AsNoTracking()
                .Include(i => i.Debt)
                .Where(i => i.Debt.UserId == userId &&
                            !i.IsPaid &&
                            !i.Debt.IsSettled &&
                            i.DueDate.Year == year &&
                            i.DueDate.Month == month)
                .OrderBy(i => i.DueDate)
                .ToListAsync();
        }

        public async Task<IReadOnlyList<DebtInstallment>> GetCommittedByMonthAsync(Guid userId, int year, int month)
        {
            // Una cuota pagada sigue comprometiendo el ingreso del mes; una de deuda ya liquidada, no
            return await _dbSet
                .AsNoTracking()
                .Include(i => i.Debt)
                .Where(i => i.Debt.UserId == userId &&
                            (i.IsPaid || !i.Debt.IsSettled) &&
                            i.DueDate.Year == year &&
                            i.DueDate.Month == month)
                .OrderBy(i => i.DueDate)
                .ToListAsync();
        }

        public async Task AddRangeAsync(IEnumerable<DebtInstallment> installments)
        {
            await _dbSet.AddRangeAsync(installments);
        }
    }
}