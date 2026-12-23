using System;

namespace Domain.ValueObjects.Transactions.TransactionCategorySplit
{
    public record AllocatedAmount
    {
        public decimal Value { get; }

        public AllocatedAmount(decimal value)
        {
            if (value <= 0)
                throw new ArgumentException("Allocated split amount must be greater than zero.");

            Value = Math.Round(value, 2, MidpointRounding.ToEven);
        }
    }
}