using System;
using Domain.Entities.DebtsAndGoals;

namespace Domain.Entities.Transactions
{
    public class TransactionGoalDeposit
    {
        public Guid TransactionId { get; private set; }
        public Guid SavingsGoalId { get; private set; }

        public Transaction Transaction { get; private set; } = null!;
        public SavingsGoal SavingsGoal { get; private set; } = null!;

        private TransactionGoalDeposit() { }

        public TransactionGoalDeposit(Guid transactionId, Guid savingsGoalId)
        {
            if (transactionId == Guid.Empty)
                throw new ArgumentException("TransactionId cannot be empty.", nameof(transactionId));
            if (savingsGoalId == Guid.Empty)
                throw new ArgumentException("SavingsGoalId cannot be empty.", nameof(savingsGoalId));

            TransactionId = transactionId;
            SavingsGoalId = savingsGoalId;
        }
    }
}