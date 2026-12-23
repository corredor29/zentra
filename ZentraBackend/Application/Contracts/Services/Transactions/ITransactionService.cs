using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using Application.DTOs.Transactions.Requests;
using Application.DTOs.Transactions.Responses;

namespace Application.Contracts.Services.Transactions
{
    public interface ITransactionService
    {
        Task<IReadOnlyList<TransactionResponse>> GetByMonthlyPeriodIdAsync(Guid userId, Guid monthlyPeriodId);
        Task<TransactionResponse?> GetByIdAsync(Guid userId, Guid transactionId);
        Task<TransactionResponse> RegisterAsync(Guid userId, RegisterTransactionRequest request);
        Task DeleteAsync(Guid userId, Guid transactionId);
    }
}