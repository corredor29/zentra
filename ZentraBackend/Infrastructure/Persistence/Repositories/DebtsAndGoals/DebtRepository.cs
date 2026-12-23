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
    public class DebtRepository : Repository<Debt>, IDebtRepository
    {
        public DebtRepository(ZentraDbContext context) : base(context)
        {
        }

        public override async Task<Debt?> GetByIdAsync(Guid id)
        {
            return await _dbSet
                .Include(d => d.DebtType)
                .FirstOrDefaultAsync(d => d.Id == id);
        }

        public async Task<IReadOnlyList<Debt>> GetActiveByUserIdAsync(Guid userId)
        {
            return await _dbSet
                .AsNoTracking()
                .Include(d => d.DebtType)
                .Where(d => d.UserId == userId && !d.IsSettled)
                .OrderByDescending(d => d.CreatedAt)
                .ToListAsync();
        }

        public async Task<IReadOnlyList<Debt>> GetAllByUserIdAsync(Guid userId)
        {
            return await _dbSet
                .AsNoTracking()
                .Include(d => d.DebtType)
                .Where(d => d.UserId == userId)
                .OrderByDescending(d => d.CreatedAt)
                .ToListAsync();
        }
    }
}