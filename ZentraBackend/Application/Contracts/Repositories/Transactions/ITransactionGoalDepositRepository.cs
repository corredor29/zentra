using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using Domain.Entities.Transactions;

namespace Application.Contracts.Repositories.Transactions
{
    public interface ITransactionGoalDepositRepository
    {
        Task<IReadOnlyList<TransactionGoalDeposit>> GetBySavingsGoalIdAsync(Guid savingsGoalId);
        Task<decimal> GetTotalSavedForGoalAsync(Guid savingsGoalId);
        Task AddAsync(TransactionGoalDeposit deposit);
    }
}