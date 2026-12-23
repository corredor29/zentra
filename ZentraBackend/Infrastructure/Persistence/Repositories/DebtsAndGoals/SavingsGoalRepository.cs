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
    public class SavingsGoalRepository : Repository<SavingsGoal>, ISavingsGoalRepository
    {
        public SavingsGoalRepository(ZentraDbContext context) : base(context)
        {
        }

        public override async Task<SavingsGoal?> GetByIdAsync(Guid id)
        {
            return await _dbSet
                .Include(g => g.HoldingAccount)
                .FirstOrDefaultAsync(g => g.Id == id);
        }

        public async Task<IReadOnlyList<SavingsGoal>> GetActiveByUserIdAsync(Guid userId)
        {
            return await _dbSet
                .AsNoTracking()
                .Include(g => g.HoldingAccount)
                .Where(g => g.UserId == userId && !g.IsAchieved)
                .ToListAsync();
        }

        public async Task<IReadOnlyList<SavingsGoal>> GetAllByUserIdAsync(Guid userId)
        {
            return await _dbSet
                .AsNoTracking()
                .Where(g => g.UserId == userId)
                .ToListAsync();
        }
    }
}