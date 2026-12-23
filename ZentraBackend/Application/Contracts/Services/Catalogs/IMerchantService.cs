using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using Application.DTOs.Catalogs.Requests;
using Application.DTOs.Catalogs.Responses;

namespace Application.Contracts.Services.Catalogs
{
    public interface IMerchantService
    {
        Task<IReadOnlyList<MerchantResponse>> GetByUserIdAsync(Guid userId);
        Task<MerchantResponse?> GetByIdAsync(Guid userId, Guid merchantId);
        Task<(MerchantResponse Merchant, bool Created)> GetOrCreateByNameAsync(Guid userId, CreateMerchantRequest request);
        Task AssignDefaultCategoryAsync(Guid userId, Guid merchantId, Guid categoryId);
    }
}