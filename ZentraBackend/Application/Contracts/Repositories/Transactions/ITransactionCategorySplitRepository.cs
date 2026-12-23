using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using Domain.Entities.Transactions;

namespace Application.Contracts.Repositories.Transactions
{
    public interface ITransactionCategorySplitRepository
    {
        Task<IReadOnlyList<TransactionCategorySplit>> GetByTransactionIdAsync(Guid transactionId);
        Task<decimal> GetTotalSpentByCategoryInPeriodAsync(Guid monthlyPeriodId, Guid categoryId);
        Task AddRangeAsync(IEnumerable<TransactionCategorySplit> splits);
    }
}