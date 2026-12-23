using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Application.Contracts.Repositories.Common;
using Application.Contracts.Services.DebtsAndGoals;
using Application.DTOs.DebtsAndGoals.Responses;
using Domain.Entities.DebtsAndGoals;

namespace Application.Services.DebtsAndGoals
{
    public class DebtInstallmentService : IDebtInstallmentService
    {
        private readonly IUnitOfWork _unitOfWork;

        public DebtInstallmentService(IUnitOfWork unitOfWork)
        {
            _unitOfWork = unitOfWork;
        }

        public async Task<IReadOnlyList<DebtInstallmentResponse>> GetByDebtIdAsync(Guid userId, Guid debtId)
        {
            var debt = await _unitOfWork.Debts.GetByIdAsync(debtId);
            if (debt is null || debt.UserId != userId)
                return Array.Empty<DebtInstallmentResponse>();

            var installments = await _unitOfWork.DebtInstallments.GetByDebtIdAsync(debtId);
            return installments.OrderBy(i => i.InstallmentNumber.Value).Select(ToDto).ToList();
        }

        public async Task<IReadOnlyList<DebtInstallmentResponse>> GetUnpaidByMonthAsync(Guid userId, int year, int month)
        {
            var installments = await _unitOfWork.DebtInstallments.GetUnpaidByMonthAsync(userId, year, month);
            return installments.OrderBy(i => i.DueDate).Select(ToDto).ToList();
        }

        public async Task<DebtInstallmentResponse?> MarkAsPaidAsync(Guid userId, Guid installmentId)
        {
            var installment = await _unitOfWork.DebtInstallments.GetByIdAsync(installmentId);
            if (installment is null) return null;

            var debt = await _unitOfWork.Debts.GetByIdAsync(installment.DebtId);
            if (debt is null || debt.UserId != userId)
                return null;

            installment.MarkAsPaid();
            _unitOfWork.DebtInstallments.Update(installment);

            var allInstallments = await _unitOfWork.DebtInstallments.GetByDebtIdAsync(debt.Id);
            if (allInstallments.All(i => i.IsPaid || i.Id == installment.Id))
            {
                debt.MarkAsSettled();
                _unitOfWork.Debts.Update(debt);
            }

            await _unitOfWork.SaveChangesAsync();

            return ToDto(installment);
        }

        private static DebtInstallmentResponse ToDto(DebtInstallment entity) => new(
            entity.Id,
            entity.InstallmentNumber.Value,
            entity.DueDate,
            entity.PrincipalPortion.Value,
            entity.InterestPortion.Value,
            entity.TotalInstallmentAmount,
            entity.IsPaid
        );
    }
}