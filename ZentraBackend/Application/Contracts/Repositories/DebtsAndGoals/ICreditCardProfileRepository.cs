using System;
using System.Threading.Tasks;
using Domain.Entities.DebtsAndGoals;

namespace Application.Contracts.Repositories.DebtsAndGoals
{
    public interface ICreditCardProfileRepository
    {
        Task<CreditCardProfile?> GetByDebtIdAsync(Guid debtId);
        Task<CreditCardProfile?> GetByFinancialAccountIdAsync(Guid financialAccountId);
        Task AddAsync(CreditCardProfile profile);
        Task UpdateAsync(CreditCardProfile profile);
    }
}