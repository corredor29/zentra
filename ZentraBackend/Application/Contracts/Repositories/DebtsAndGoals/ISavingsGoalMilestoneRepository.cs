using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using Application.Contracts.Repositories.Common;
using Domain.Entities.DebtsAndGoals;

namespace Application.Contracts.Repositories.DebtsAndGoals
{
    public interface ISavingsGoalMilestoneRepository : IRepository<SavingsGoalMilestone>
    {
        Task<IReadOnlyList<SavingsGoalMilestone>> GetBySavingsGoalIdAsync(Guid savingsGoalId);
    }
}