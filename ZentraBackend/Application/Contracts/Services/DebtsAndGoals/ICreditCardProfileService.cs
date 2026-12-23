using System;
using System.Threading.Tasks;
using Application.DTOs.DebtsAndGoals.Requests;
using Domain.Entities.DebtsAndGoals;

namespace Application.Contracts.Services.DebtsAndGoals
{
    public interface ICreditCardProfileService
    {
        Task<CreditCardProfile?> GetByDebtIdAsync(Guid userId, Guid debtId);
        Task<CreditCardProfile?> GetByFinancialAccountIdAsync(Guid userId, Guid financialAccountId);
        Task<CreditCardProfile> CreateOrUpdateAsync(Guid userId, Guid debtId, CreditCardProfileRequest request);
    }
}