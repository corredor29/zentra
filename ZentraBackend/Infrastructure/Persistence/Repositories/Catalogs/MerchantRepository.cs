using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Application.Contracts.Repositories.Catalogs;
using Domain.Entities.Catalogs;
using Domain.ValueObjects.Catalogs.Merchant;
using Infrastructure.Persistence.Repositories.Common;
using Microsoft.EntityFrameworkCore;

namespace Infrastructure.Persistence.Repositories.Catalogs
{
    public class MerchantRepository : Repository<Merchant>, IMerchantRepository
    {
        public MerchantRepository(ZentraDbContext context) : base(context)
        {
        }

        public async Task<IReadOnlyList<Merchant>> GetByUserIdAsync(Guid userId)
        {
            return await _dbSet
                .AsNoTracking()
                .Where(m => m.UserId == userId)
                .ToListAsync();
        }

        public async Task<Merchant?> GetByNameAsync(Guid userId, string merchantName)
        {
            var nameVo = new MerchantName(merchantName);
            return await _dbSet.FirstOrDefaultAsync(m => m.UserId == userId && m.Name == nameVo);
        }
    }
}