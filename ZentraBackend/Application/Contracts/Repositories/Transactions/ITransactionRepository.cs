using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using Application.Contracts.Repositories.Common;
using Domain.Entities.Transactions;

namespace Application.Contracts.Repositories.Transactions
{
    public interface ITransactionRepository : IRepository<Transaction>
    {
        Task<IReadOnlyList<Transaction>> GetByMonthlyPeriodIdAsync(Guid monthlyPeriodId);
        Task<IReadOnlyList<Transaction>> GetByAccountIdAsync(Guid financialAccountId);
        Task<IReadOnlyList<Transaction>> GetVariableOutflowsByPeriodAsync(Guid monthlyPeriodId);
    }
}