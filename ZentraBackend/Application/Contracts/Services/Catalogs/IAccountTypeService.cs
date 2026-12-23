using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using Application.DTOs.Catalogs.Responses;

namespace Application.Contracts.Services.Catalogs
{
    public interface IAccountTypeService
    {
        Task<IReadOnlyList<AccountTypeResponse>> GetAllAsync();
        Task<AccountTypeResponse?> GetByIdAsync(Guid id);
        Task<AccountTypeResponse?> GetByCodeAsync(string code);
    }
}