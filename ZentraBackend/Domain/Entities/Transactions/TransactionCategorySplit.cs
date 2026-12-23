using System;
using Domain.Entities.Budgets;
using Domain.ValueObjects.Transactions.TransactionCategorySplit;

namespace Domain.Entities.Transactions
{
    public class TransactionCategorySplit
    {
        public Guid TransactionId { get; private set; }
        public Guid CategoryId { get; private set; }
        public AllocatedAmount AllocatedAmount { get; private set; } = null!;

        public Transaction Transaction { get; private set; } = null!;
        public Category Category { get; private set; } = null!;

        private TransactionCategorySplit() { }

        public TransactionCategorySplit(
            Guid transactionId,
            Guid categoryId,
            AllocatedAmount allocatedAmount)
        {
            if (transactionId == Guid.Empty)
                throw new ArgumentException("TransactionId cannot be empty.", nameof(transactionId));
            if (categoryId == Guid.Empty)
                throw new ArgumentException("CategoryId cannot be empty.", nameof(categoryId));

            TransactionId = transactionId;
            CategoryId = categoryId;
            AllocatedAmount = allocatedAmount ?? throw new ArgumentNullException(nameof(allocatedAmount));
        }
    }
}