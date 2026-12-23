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
    public class SavingsGoalMilestoneRepository : Repository<SavingsGoalMilestone>, ISavingsGoalMilestoneRepository
    {
        public SavingsGoalMilestoneRepository(ZentraDbContext context) : base(context)
        {
        }

        public async Task<IReadOnlyList<SavingsGoalMilestone>> GetBySavingsGoalIdAsync(Guid savingsGoalId)
        {
            return await _dbSet
                .AsNoTracking()
                .Where(m => m.SavingsGoalId == savingsGoalId)
                .ToListAsync();
        }
    }
}