using System;
using System.Threading.Tasks;
using Application.Contracts.Repositories.DebtsAndGoals;
using Domain.Entities.DebtsAndGoals;
using Microsoft.EntityFrameworkCore;

namespace Infrastructure.Persistence.Repositories.DebtsAndGoals
{
    public class CreditCardProfileRepository : ICreditCardProfileRepository
    {
        private readonly ZentraDbContext _context;

        public CreditCardProfileRepository(ZentraDbContext context)
        {
            _context = context;
        }

        public async Task<CreditCardProfile?> GetByDebtIdAsync(Guid debtId)
        {
            return await _context.CreditCardProfiles
                .Include(c => c.FinancialAccount)
                .FirstOrDefaultAsync(c => c.DebtId == debtId);
        }

        public async Task<CreditCardProfile?> GetByFinancialAccountIdAsync(Guid financialAccountId)
        {
            return await _context.CreditCardProfiles
                .Include(c => c.Debt)
                .FirstOrDefaultAsync(c => c.FinancialAccountId == financialAccountId);
        }

        public async Task AddAsync(CreditCardProfile profile)
        {
            await _context.CreditCardProfiles.AddAsync(profile);
        }

        public Task UpdateAsync(CreditCardProfile profile)
        {
            _context.CreditCardProfiles.Update(profile);
            return Task.CompletedTask;
        }
    }
}