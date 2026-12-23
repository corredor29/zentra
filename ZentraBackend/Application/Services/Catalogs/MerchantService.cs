using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Application.Contracts.Repositories.Common;
using Application.Contracts.Services.Catalogs;
using Application.DTOs.Catalogs.Requests;
using Application.DTOs.Catalogs.Responses;
using Domain.Entities.Catalogs;
using Domain.ValueObjects.Catalogs.Merchant;

namespace Application.Services.Catalogs
{
    public class MerchantService : IMerchantService
    {
        private readonly IUnitOfWork _unitOfWork;

        public MerchantService(IUnitOfWork unitOfWork)
        {
            _unitOfWork = unitOfWork;
        }

        public async Task<IReadOnlyList<MerchantResponse>> GetByUserIdAsync(Guid userId)
        {
            var merchants = await _unitOfWork.Merchants.GetByUserIdAsync(userId);
            return merchants.Select(m => ToDto(m, null)).ToList();
        }

        public async Task<MerchantResponse?> GetByIdAsync(Guid userId, Guid merchantId)
        {
            var merchant = await _unitOfWork.Merchants.GetByIdAsync(merchantId);
            if (merchant is null || merchant.UserId != userId)
                return null;

            string? categoryName = null;
            if (merchant.DefaultCategoryId.HasValue)
            {
                var category = await _unitOfWork.Categories.GetByIdAsync(merchant.DefaultCategoryId.Value);
                categoryName = category?.Name.Value;
            }

            return ToDto(merchant, categoryName);
        }

        public async Task<(MerchantResponse Merchant, bool Created)> GetOrCreateByNameAsync(Guid userId, CreateMerchantRequest request)
        {
            var nameVo = new MerchantName(request.Name);
            var existing = await _unitOfWork.Merchants.GetByNameAsync(userId, nameVo.Value);

            if (existing is not null)
            {
                return (ToDto(existing, null), false);
            }

            if (request.DefaultCategoryId.HasValue)
                await EnsureCategoryBelongsToUserAsync(userId, request.DefaultCategoryId.Value);

            var merchant = new Merchant(userId, nameVo, request.DefaultCategoryId);
            await _unitOfWork.Merchants.AddAsync(merchant);
            await _unitOfWork.SaveChangesAsync();

            return (ToDto(merchant, null), true);
        }

        public async Task AssignDefaultCategoryAsync(Guid userId, Guid merchantId, Guid categoryId)
        {
            var merchant = await _unitOfWork.Merchants.GetByIdAsync(merchantId);
            if (merchant is null || merchant.UserId != userId)
                throw new InvalidOperationException("El comercio no existe o no pertenece al usuario.");

            await EnsureCategoryBelongsToUserAsync(userId, categoryId);

            merchant.AssignDefaultCategory(categoryId);
            _unitOfWork.Merchants.Update(merchant);
            await _unitOfWork.SaveChangesAsync();
        }

        private async Task EnsureCategoryBelongsToUserAsync(Guid userId, Guid categoryId)
        {
            var category = await _unitOfWork.Categories.GetByIdAsync(categoryId);
            if (category is null || category.UserId != userId)
                throw new InvalidOperationException("La categoría no existe o no pertenece al usuario.");
        }

        private static MerchantResponse ToDto(Merchant merchant, string? defaultCategoryName) => new(
            merchant.Id,
            merchant.Name.Value,
            merchant.DefaultCategoryId,
            defaultCategoryName
        );
    }
}