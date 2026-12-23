using System;

namespace Domain.ValueObjects.Transactions.TransactionDebtSettlement
{
    public record AmountApplied
    {
        public decimal Value { get; }

        public AmountApplied(decimal value)
        {
            if (value <= 0)
                throw new ArgumentException("Amount applied to debt installment must be greater than zero.");

            Value = Math.Round(value, 2, MidpointRounding.ToEven);
        }
    }
}