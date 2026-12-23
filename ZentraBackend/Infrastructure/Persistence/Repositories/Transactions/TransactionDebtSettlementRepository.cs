using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Application.Contracts.Repositories.Transactions;
using Domain.Entities.Transactions;
using Microsoft.EntityFrameworkCore;

namespace Infrastructure.Persistence.Repositories.Transactions
{
    public class TransactionDebtSettlementRepository : ITransactionDebtSettlementRepository
    {
        private readonly ZentraDbContext _context;

        public TransactionDebtSettlementRepository(ZentraDbContext context)
        {
            _context = context;
        }

        public async Task<IReadOnlyList<TransactionDebtSettlement>> GetByDebtInstallmentIdAsync(Guid debtInstallmentId)
        {
            return await _context.TransactionDebtSettlements
                .AsNoTracking()
                .Include(s => s.Transaction)
                .Where(s => s.DebtInstallmentId == debtInstallmentId)
                .ToListAsync();
        }

        public async Task AddAsync(TransactionDebtSettlement settlement)
        {
            await _context.TransactionDebtSettlements.AddAsync(settlement);
        }
    }
}