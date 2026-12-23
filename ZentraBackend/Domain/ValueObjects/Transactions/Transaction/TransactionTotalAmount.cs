using System;

namespace Domain.ValueObjects.Transactions.Transaction
{
    public record TransactionTotalAmount
    {
        public decimal Value { get; }

        public TransactionTotalAmount(decimal value)
        {
            if (value <= 0)
                throw new ArgumentException("Transaction total amount must be greater than zero.");

            Value = Math.Round(value, 2, MidpointRounding.ToEven);
        }
    }
}