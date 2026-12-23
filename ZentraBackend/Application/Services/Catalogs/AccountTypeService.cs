using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Application.Contracts.Repositories.Common;
using Application.Contracts.Services.Catalogs;
using Application.DTOs.Catalogs.Responses;
using Domain.Entities.Catalogs;

namespace Application.Services.Catalogs
{
    public class AccountTypeService : IAccountTypeService
    {
        private readonly IUnitOfWork _unitOfWork;

        public AccountTypeService(IUnitOfWork unitOfWork)
        {
            _unitOfWork = unitOfWork;
        }

        public async Task<IReadOnlyList<AccountTypeResponse>> GetAllAsync()
        {
            var types = await _unitOfWork.AccountTypes.GetAllAsync();
            return types.Select(ToDto).ToList();
        }

        public async Task<AccountTypeResponse?> GetByIdAsync(Guid id)
        {
            var accountType = await _unitOfWork.AccountTypes.GetByIdAsync(id);
            return accountType is null ? null : ToDto(accountType);
        }

        public async Task<AccountTypeResponse?> GetByCodeAsync(string code)
        {
            var accountType = await _unitOfWork.AccountTypes.GetByCodeAsync(code);
            return accountType is null ? null : ToDto(accountType);
        }

        private static AccountTypeResponse ToDto(AccountType entity) => new(
            entity.Id,
            entity.Code.Value,
            entity.Name.Value,
            entity.AllowsNegativeBalance
        );
    }
}