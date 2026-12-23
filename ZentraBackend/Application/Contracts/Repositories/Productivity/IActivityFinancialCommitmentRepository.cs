using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using Domain.Entities.Productivity;

namespace Application.Contracts.Repositories.Productivity
{
    public interface IActivityFinancialCommitmentRepository
    {
        Task<ActivityFinancialCommitment?> GetByActivityIdAsync(Guid activityId);
        Task<decimal> GetTotalUnexecutedReservedByCategoryInWeekAsync(Guid userId, Guid categoryId, DateOnly weekMondayDate);
        Task<decimal> GetTotalUnexecutedReservedInWeekAsync(Guid userId, DateOnly weekMondayDate);
        Task AddAsync(ActivityFinancialCommitment commitment);
        Task UpdateAsync(ActivityFinancialCommitment commitment);
        Task RemoveAsync(ActivityFinancialCommitment commitment);
    }
}