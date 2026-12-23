using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Application.Contracts.Repositories.Transactions;
using Domain.Entities.Transactions;
using Microsoft.EntityFrameworkCore;

namespace Infrastructure.Persistence.Repositories.Transactions
{
    public class TransactionCategorySplitRepository : ITransactionCategorySplitRepository
    {
        private readonly ZentraDbContext _context;

        public TransactionCategorySplitRepository(ZentraDbContext context)
        {
            _context = context;
        }

        public async Task<IReadOnlyList<TransactionCategorySplit>> GetByTransactionIdAsync(Guid transactionId)
        {
            return await _context.TransactionCategorySplits
                .AsNoTracking()
                .Include(s => s.Category)
                .Where(s => s.TransactionId == transactionId)
                .ToListAsync();
        }

        public async Task<decimal> GetTotalSpentByCategoryInPeriodAsync(Guid monthlyPeriodId, Guid categoryId)
        {
            var splits = await _context.TransactionCategorySplits
                .AsNoTracking()
                .Include(s => s.Transaction)
                .Where(s => s.CategoryId == categoryId &&
                            s.Transaction.MonthlyPeriodId == monthlyPeriodId &&
                            !s.Transaction.IsInflow)
                .ToListAsync();

            return splits.Sum(s => s.AllocatedAmount.Value);
        }

        public async Task AddRangeAsync(IEnumerable<TransactionCategorySplit> splits)
        {
            await _context.TransactionCategorySplits.AddRangeAsync(splits);
        }
    }
}