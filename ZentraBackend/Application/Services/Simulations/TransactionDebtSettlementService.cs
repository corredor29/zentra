using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Application.Contracts.Repositories.Common;
using Application.Contracts.Services.Transactions;
using Domain.Entities.Transactions;
using Domain.ValueObjects.Transactions.TransactionDebtSettlement;

namespace Application.Services.Transactions
{
    public class TransactionDebtSettlementService : ITransactionDebtSettlementService
    {
        private readonly IUnitOfWork _unitOfWork;

        public TransactionDebtSettlementService(IUnitOfWork unitOfWork)
        {
            _unitOfWork = unitOfWork;
        }

        public async Task<IReadOnlyList<TransactionDebtSettlement>> GetByDebtInstallmentIdAsync(
            Guid userId,
            Guid debtInstallmentId)
        {
            var installment = await _unitOfWork.DebtInstallments.GetByIdAsync(debtInstallmentId);
            if (installment is null)
                return Array.Empty<TransactionDebtSettlement>();

            var debt = await _unitOfWork.Debts.GetByIdAsync(installment.DebtId);
            if (debt is null || debt.UserId != userId)
                return Array.Empty<TransactionDebtSettlement>();

            return await _unitOfWork.TransactionDebtSettlements.GetByDebtInstallmentIdAsync(debtInstallmentId);
        }

        public async Task<TransactionDebtSettlement> ApplyTransactionToInstallmentAsync(
            Guid transactionId,
            Guid debtInstallmentId,
            decimal amountApplied)
        {
            var installment = await _unitOfWork.DebtInstallments.GetByIdAsync(debtInstallmentId)
                ?? throw new InvalidOperationException("La cuota de deuda especificada no existe.");

            var settlement = new TransactionDebtSettlement(
                transactionId,
                debtInstallmentId,
                new AmountApplied(amountApplied)
            );

            await _unitOfWork.TransactionDebtSettlements.AddAsync(settlement);

            var existingSettlements = await _unitOfWork.TransactionDebtSettlements.GetByDebtInstallmentIdAsync(debtInstallmentId);
            var totalPaidTowardsInstallment = existingSettlements.Sum(s => s.AmountApplied.Value) + amountApplied;

            if (totalPaidTowardsInstallment >= installment.TotalInstallmentAmount)
            {
                installment.MarkAsPaid();
                _unitOfWork.DebtInstallments.Update(installment);

                var allDebtInstallments = await _unitOfWork.DebtInstallments.GetByDebtIdAsync(installment.DebtId);
                if (allDebtInstallments.All(i => i.IsPaid || i.Id == installment.Id))
                {
                    var debt = await _unitOfWork.Debts.GetByIdAsync(installment.DebtId);
                    if (debt is not null)
                    {
                        debt.MarkAsSettled();
                        _unitOfWork.Debts.Update(debt);
                    }
                }
            }

            await _unitOfWork.SaveChangesAsync();
            return settlement;
        }
    }
}