using System;
using Domain.Entities.Budgets;
using Domain.Entities.DebtsAndGoals;
using Domain.Entities.Transactions;
using Domain.ValueObjects.Productivity.ActivityFinancialCommitment;

namespace Domain.Entities.Productivity
{
    public class ActivityFinancialCommitment
    {
        public Guid ActivityId { get; private set; }
        public Guid BudgetCategoryId { get; private set; }
        public ReservedAmount ReservedAmount { get; private set; } = null!;
        public Guid? LinkedDebtInstallmentId { get; private set; }
        public Guid? ExecutedTransactionId { get; private set; }

        public Activity Activity { get; private set; } = null!;
        public Category BudgetCategory { get; private set; } = null!;
        public DebtInstallment? LinkedDebtInstallment { get; private set; }
        public Transaction? ExecutedTransaction { get; private set; }

        private ActivityFinancialCommitment() { }

        public ActivityFinancialCommitment(
            Guid activityId,
            Guid budgetCategoryId,
            ReservedAmount reservedAmount,
            Guid? linkedDebtInstallmentId = null)
        {
            if (activityId == Guid.Empty)
                throw new ArgumentException("ActivityId cannot be empty.", nameof(activityId));
            if (budgetCategoryId == Guid.Empty)
                throw new ArgumentException("BudgetCategoryId cannot be empty.", nameof(budgetCategoryId));

            ActivityId = activityId;
            BudgetCategoryId = budgetCategoryId;
            ReservedAmount = reservedAmount ?? throw new ArgumentNullException(nameof(reservedAmount));
            LinkedDebtInstallmentId = linkedDebtInstallmentId;
        }

        public void MarkAsExecuted(Guid transactionId)
        {
            if (transactionId == Guid.Empty)
                throw new ArgumentException("TransactionId cannot be empty.", nameof(transactionId));

            ExecutedTransactionId = transactionId;
        }

        public void UpdateReservedAmount(ReservedAmount newAmount)
        {
            if (ExecutedTransactionId.HasValue)
                throw new InvalidOperationException("Cannot modify reserved amount after transaction is executed.");

            ReservedAmount = newAmount ?? throw new ArgumentNullException(nameof(newAmount));
        }
    }
}