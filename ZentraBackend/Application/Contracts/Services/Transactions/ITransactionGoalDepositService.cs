using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using Domain.Entities.Transactions;

namespace Application.Contracts.Services.Transactions
{
    public interface ITransactionGoalDepositService
    {
        Task<IReadOnlyList<TransactionGoalDeposit>> GetBySavingsGoalIdAsync(Guid userId, Guid savingsGoalId);
        Task<decimal> GetTotalSavedForGoalAsync(Guid userId, Guid savingsGoalId);
        Task<TransactionGoalDeposit> LinkTransactionToGoalAsync(Guid transactionId, Guid savingsGoalId);
    }
}