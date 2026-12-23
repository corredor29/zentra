using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using Application.DTOs.Catalogs.Responses;

namespace Application.Contracts.Services.Catalogs
{
    public interface IFinancialInstitutionService
    {
        Task<IReadOnlyList<FinancialInstitutionResponse>> GetAllAsync();
        Task<FinancialInstitutionResponse?> GetByIdAsync(Guid id);
        Task<FinancialInstitutionResponse?> GetByAndroidPackageNameAsync(string packageName);
    }
}