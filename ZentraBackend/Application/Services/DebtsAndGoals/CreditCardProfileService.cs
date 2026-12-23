using System;
using System.Threading.Tasks;
using Application.Contracts.Repositories.Common;
using Application.Contracts.Services.DebtsAndGoals;
using Application.DTOs.DebtsAndGoals.Requests;
using Domain.Entities.DebtsAndGoals;
using Domain.ValueObjects.DebtsAndGoals.CreditCardProfile;

namespace Application.Services.DebtsAndGoals
{
    public class CreditCardProfileService : ICreditCardProfileService
    {
        private readonly IUnitOfWork _unitOfWork;

        public CreditCardProfileService(IUnitOfWork unitOfWork)
        {
            _unitOfWork = unitOfWork;
        }

        public async Task<CreditCardProfile?> GetByDebtIdAsync(Guid userId, Guid debtId)
        {
            var debt = await _unitOfWork.Debts.GetByIdAsync(debtId);
            if (debt is null || debt.UserId != userId)
                return null;

            return await _unitOfWork.CreditCardProfiles.GetByDebtIdAsync(debtId);
        }

        public async Task<CreditCardProfile?> GetByFinancialAccountIdAsync(Guid userId, Guid financialAccountId)
        {
            var account = await _unitOfWork.FinancialAccounts.GetByIdAsync(financialAccountId);
            if (account is null || account.UserId != userId)
                return null;

            return await _unitOfWork.CreditCardProfiles.GetByFinancialAccountIdAsync(financialAccountId);
        }

        public async Task<CreditCardProfile> CreateOrUpdateAsync(
            Guid userId,
            Guid debtId,
            CreditCardProfileRequest request)
        {
            var debt = await _unitOfWork.Debts.GetByIdAsync(debtId);
            if (debt is null || debt.UserId != userId)
                throw new InvalidOperationException("La deuda asociada no existe o no pertenece al usuario.");

            var account = await _unitOfWork.FinancialAccounts.GetByIdAsync(request.FinancialAccountId);
            if (account is null || account.UserId != userId)
                throw new InvalidOperationException("La cuenta financiera no existe o no pertenece al usuario.");

            var existing = await _unitOfWork.CreditCardProfiles.GetByDebtIdAsync(debtId);
            var limitVo = new CreditLimit(request.CreditLimit);
            var cutoffVo = new BillingCutoffDay(request.BillingCutoffDay);
            var dueVo = new PaymentDueDay(request.PaymentDueDay);

            if (existing is not null)
            {
                existing.UpdateCardTerms(limitVo, cutoffVo, dueVo);
                await _unitOfWork.CreditCardProfiles.UpdateAsync(existing);
                await _unitOfWork.SaveChangesAsync();
                return existing;
            }

            var profile = new CreditCardProfile(
                debtId,
                request.FinancialAccountId,
                limitVo,
                cutoffVo,
                dueVo
            );

            await _unitOfWork.CreditCardProfiles.AddAsync(profile);
            await _unitOfWork.SaveChangesAsync();

            return profile;
        }
    }
}