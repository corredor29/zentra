using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using Domain.Entities.Transactions;

namespace Application.Contracts.Repositories.Transactions
{
    public interface ITransactionDebtSettlementRepository
    {
        Task<IReadOnlyList<TransactionDebtSettlement>> GetByDebtInstallmentIdAsync(Guid debtInstallmentId);
        Task AddAsync(TransactionDebtSettlement settlement);
    }
}