using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using Application.DTOs.Catalogs.Requests;
using Application.DTOs.Catalogs.Responses;

namespace Application.Contracts.Services.Catalogs
{
    public interface IFinancialAccountService
    {
        Task<IReadOnlyList<FinancialAccountResponse>> GetActiveByUserIdAsync(Guid userId);
        Task<FinancialAccountResponse?> GetByIdAsync(Guid userId, Guid accountId);
        Task<FinancialAccountResponse> CreateAsync(Guid userId, CreateFinancialAccountRequest request);
        Task DeactivateAsync(Guid userId, Guid accountId);
    }
}