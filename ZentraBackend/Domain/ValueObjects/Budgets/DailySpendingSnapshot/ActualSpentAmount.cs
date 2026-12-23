using System;

namespace Domain.ValueObjects.Budgets.DailySpendingSnapshot
{
    public record ActualSpentAmount
    {
        public decimal Value { get; }

        public ActualSpentAmount(decimal value)
        {
            if (value < 0)
                throw new ArgumentException("Actual spent amount cannot be negative.");

            Value = Math.Round(value, 2, MidpointRounding.ToEven);
        }
    }
}