using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Application.Contracts.Repositories.Catalogs;
using Domain.Entities.Catalogs;
using Domain.ValueObjects.Catalogs.FinancialAccount;
using Infrastructure.Persistence.Repositories.Common;
using Microsoft.EntityFrameworkCore;

namespace Infrastructure.Persistence.Repositories.Catalogs
{
    public class FinancialAccountRepository : Repository<FinancialAccount>, IFinancialAccountRepository
    {
        public FinancialAccountRepository(ZentraDbContext context) : base(context)
        {
        }

        public override async Task<FinancialAccount?> GetByIdAsync(Guid id)
        {
            return await _dbSet
                .Include(a => a.AccountType)
                .Include(a => a.Institution)
                .FirstOrDefaultAsync(a => a.Id == id);
        }

        public async Task<IReadOnlyList<FinancialAccount>> GetActiveByUserIdAsync(Guid userId)
        {
            return await _dbSet
                .AsNoTracking()
                .Include(a => a.AccountType)
                .Include(a => a.Institution)
                .Where(a => a.UserId == userId && a.IsActive)
                .OrderBy(a => a.CreatedAt)
                .ToListAsync();
        }

        public async Task<bool> ExistsByNameAsync(Guid userId, string accountName)
        {
            var nameVo = new AccountName(accountName);
            return await _dbSet.AnyAsync(a => a.UserId == userId && a.Name == nameVo);
        }
    }
}