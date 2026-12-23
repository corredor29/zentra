using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Application.Contracts.Repositories.Transactions;
using Domain.Entities.Transactions;
using Microsoft.EntityFrameworkCore;

namespace Infrastructure.Persistence.Repositories.Transactions
{
    public class TransactionGoalDepositRepository : ITransactionGoalDepositRepository
    {
        private readonly ZentraDbContext _context;

        public TransactionGoalDepositRepository(ZentraDbContext context)
        {
            _context = context;
        }

        public async Task<IReadOnlyList<TransactionGoalDeposit>> GetBySavingsGoalIdAsync(Guid savingsGoalId)
        {
            return await _context.TransactionGoalDeposits
                .AsNoTracking()
                .Include(d => d.Transaction)
                .Where(d => d.SavingsGoalId == savingsGoalId)
                .ToListAsync();
        }

        public async Task<decimal> GetTotalSavedForGoalAsync(Guid savingsGoalId)
        {
            var deposits = await _context.TransactionGoalDeposits
                .AsNoTracking()
                .Include(d => d.Transaction)
                .Where(d => d.SavingsGoalId == savingsGoalId)
                .ToListAsync();

            return deposits.Sum(d => d.Transaction.TotalAmount.Value);
        }

        public async Task AddAsync(TransactionGoalDeposit deposit)
        {
            await _context.TransactionGoalDeposits.AddAsync(deposit);
        }
    }
}