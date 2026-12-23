using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Application.Contracts.Repositories.Transactions;
using Domain.Entities.Transactions;
using Infrastructure.Persistence.Repositories.Common;
using Microsoft.EntityFrameworkCore;

namespace Infrastructure.Persistence.Repositories.Transactions
{
    public class TransactionRepository : Repository<Transaction>, ITransactionRepository
    {
        public TransactionRepository(ZentraDbContext context) : base(context)
        {
        }

        public override async Task<Transaction?> GetByIdAsync(Guid id)
        {
            return await _dbSet
                .Include(t => t.FinancialAccount)
                .Include(t => t.Merchant)
                .FirstOrDefaultAsync(t => t.Id == id);
        }

        public async Task<IReadOnlyList<Transaction>> GetByMonthlyPeriodIdAsync(Guid monthlyPeriodId)
        {
            return await _dbSet
                .AsNoTracking()
                .Include(t => t.FinancialAccount)
                .Include(t => t.Merchant)
                .Where(t => t.MonthlyPeriodId == monthlyPeriodId)
                .OrderByDescending(t => t.OccurredAt)
                .ToListAsync();
        }

        public async Task<IReadOnlyList<Transaction>> GetByAccountIdAsync(Guid financialAccountId)
        {
            return await _dbSet
                .AsNoTracking()
                .Where(t => t.FinancialAccountId == financialAccountId)
                .OrderByDescending(t => t.OccurredAt)
                .ToListAsync();
        }

        public async Task<IReadOnlyList<Transaction>> GetVariableOutflowsByPeriodAsync(Guid monthlyPeriodId)
        {
            // Abonos a metas y pagos de cuotas sin categoría ya tienen su propio renglón en la ecuación de base cero
            return await _dbSet
                .AsNoTracking()
                .Where(t => t.MonthlyPeriodId == monthlyPeriodId &&
                            !t.IsInflow &&
                            (_context.TransactionCategorySplits.Any(s => s.TransactionId == t.Id) ||
                             (!_context.TransactionDebtSettlements.Any(s => s.TransactionId == t.Id) &&
                              !_context.TransactionGoalDeposits.Any(d => d.TransactionId == t.Id))))
                .ToListAsync();
        }
    }
}