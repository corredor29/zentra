using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using Application.Contracts.Repositories.Common;
using Domain.Entities.DebtsAndGoals;

namespace Application.Contracts.Repositories.DebtsAndGoals
{
    public interface ISavingsGoalRepository : IRepository<SavingsGoal>
    {
        Task<IReadOnlyList<SavingsGoal>> GetActiveByUserIdAsync(Guid userId);
        Task<IReadOnlyList<SavingsGoal>> GetAllByUserIdAsync(Guid userId);
    }
}