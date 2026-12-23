using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using Domain.Entities.Transactions;

namespace Application.Contracts.Services.Transactions
{
    public interface ITransactionDebtSettlementService
    {
        Task<IReadOnlyList<TransactionDebtSettlement>> GetByDebtInstallmentIdAsync(Guid userId, Guid debtInstallmentId);
        Task<TransactionDebtSettlement> ApplyTransactionToInstallmentAsync(Guid transactionId, Guid debtInstallmentId, decimal amountApplied);
    }
}