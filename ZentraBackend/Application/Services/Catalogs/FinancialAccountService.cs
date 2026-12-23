using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Application.Contracts.Repositories.Common;
using Application.Contracts.Services.Catalogs;
using Application.DTOs.Catalogs.Requests;
using Application.DTOs.Catalogs.Responses;
using Domain.Entities.Catalogs;
using Domain.ValueObjects.Catalogs.FinancialAccount;

namespace Application.Services.Catalogs
{
    public class FinancialAccountService : IFinancialAccountService
    {
        private readonly IUnitOfWork _unitOfWork;

        public FinancialAccountService(IUnitOfWork unitOfWork)
        {
            _unitOfWork = unitOfWork;
        }

        public async Task<IReadOnlyList<FinancialAccountResponse>> GetActiveByUserIdAsync(Guid userId)
        {
            var accounts = await _unitOfWork.FinancialAccounts.GetActiveByUserIdAsync(userId);
            var results = new List<FinancialAccountResponse>(accounts.Count);

            foreach (var account in accounts)
            {
                results.Add(await BuildDtoWithBalanceAsync(account));
            }

            return results;
        }

        public async Task<FinancialAccountResponse?> GetByIdAsync(Guid userId, Guid accountId)
        {
            var account = await _unitOfWork.FinancialAccounts.GetByIdAsync(accountId);
            if (account is null || account.UserId != userId)
                return null;

            return await BuildDtoWithBalanceAsync(account);
        }

        public async Task<FinancialAccountResponse> CreateAsync(Guid userId, CreateFinancialAccountRequest request)
        {
            var nameVo = new AccountName(request.Name);

            if (await _unitOfWork.FinancialAccounts.ExistsByNameAsync(userId, nameVo.Value))
                throw new InvalidOperationException($"Ya tienes una cuenta registrada con el nombre '{nameVo.Value}'.");

            var accountType = await _unitOfWork.AccountTypes.GetByIdAsync(request.AccountTypeId)
                ?? throw new InvalidOperationException("El tipo de cuenta especificado no existe.");

            var institution = await _unitOfWork.FinancialInstitutions.GetByIdAsync(request.InstitutionId)
                ?? throw new InvalidOperationException("La institución financiera especificada no existe.");

            if (!accountType.AllowsNegativeBalance && request.InitialBalance < 0)
                throw new InvalidOperationException($"El tipo de cuenta '{accountType.Name.Value}' no permite saldo inicial negativo.");

            var account = new FinancialAccount(
                userId,
                request.AccountTypeId,
                request.InstitutionId,
                nameVo,
                new InitialBalance(request.InitialBalance)
            );

            await _unitOfWork.FinancialAccounts.AddAsync(account);
            await _unitOfWork.SaveChangesAsync();

            var created = await _unitOfWork.FinancialAccounts.GetByIdAsync(account.Id);
            return await BuildDtoWithBalanceAsync(created ?? account);
        }

        public async Task DeactivateAsync(Guid userId, Guid accountId)
        {
            var account = await _unitOfWork.FinancialAccounts.GetByIdAsync(accountId);
            if (account is null || account.UserId != userId)
                return;

            account.Deactivate();
            _unitOfWork.FinancialAccounts.Update(account);
            await _unitOfWork.SaveChangesAsync();
        }

        private async Task<FinancialAccountResponse> BuildDtoWithBalanceAsync(FinancialAccount account)
        {
            var transactions = await _unitOfWork.Transactions.GetByAccountIdAsync(account.Id);
            var netMovements = transactions.Sum(t => t.IsInflow ? t.TotalAmount.Value : -t.TotalAmount.Value);
            var currentBalance = account.InitialBalance.Value + netMovements;

            return new FinancialAccountResponse(
                account.Id,
                account.Name.Value,
                account.AccountType?.Name.Value ?? string.Empty,
                account.Institution?.Name.Value ?? string.Empty,
                account.InitialBalance.Value,
                currentBalance,
                account.IsActive,
                account.AccountType?.Code.Value ?? string.Empty
            );
        }
    }
}