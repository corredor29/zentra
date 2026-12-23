using System;
using Domain.Entities.DebtsAndGoals;
using Domain.ValueObjects.Transactions.TransactionDebtSettlement;

namespace Domain.Entities.Transactions
{
    public class TransactionDebtSettlement
    {
        public Guid TransactionId { get; private set; }
        public Guid DebtInstallmentId { get; private set; }
        public AmountApplied AmountApplied { get; private set; } = null!;

        public Transaction Transaction { get; private set; } = null!;
        public DebtInstallment DebtInstallment { get; private set; } = null!;

        private TransactionDebtSettlement() { }

        public TransactionDebtSettlement(
            Guid transactionId,
            Guid debtInstallmentId,
            AmountApplied amountApplied)
        {
            if (transactionId == Guid.Empty)
                throw new ArgumentException("TransactionId cannot be empty.", nameof(transactionId));
            if (debtInstallmentId == Guid.Empty)
                throw new ArgumentException("DebtInstallmentId cannot be empty.", nameof(debtInstallmentId));

            TransactionId = transactionId;
            DebtInstallmentId = debtInstallmentId;
            AmountApplied = amountApplied ?? throw new ArgumentNullException(nameof(amountApplied));
        }
    }
}