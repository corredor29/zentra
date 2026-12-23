using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using Application.DTOs.Transactions.Requests;
using Application.DTOs.Transactions.Responses;

namespace Application.Contracts.Services.Transactions
{
    public interface ITransactionCategorySplitService
    {
        Task<IReadOnlyList<TransactionSplitDetailResponse>> GetByTransactionIdAsync(Guid userId, Guid transactionId);
        Task AllocateSplitsAsync(Guid transactionId, IReadOnlyList<CategorySplitItemRequest> splits);
    }
}