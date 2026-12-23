using System;
using System.Threading.Tasks;
using Domain.Entities.Productivity;

namespace Application.Contracts.Services.Productivity
{
    public interface IActivityFinancialCommitmentService
    {
        Task<ActivityFinancialCommitment?> GetByActivityIdAsync(Guid userId, Guid activityId);
        Task<ActivityFinancialCommitment> AssignCommitmentAsync(
            Guid userId,
            Guid activityId,
            Guid budgetCategoryId,
            decimal reservedAmount,
            Guid? linkedDebtInstallmentId = null);
        Task RemoveCommitmentAsync(Guid userId, Guid activityId);
    }
}