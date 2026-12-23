using System;

namespace Domain.ValueObjects.Budgets.DailySpendingSnapshot
{
    public record CalculatedDailyLimit
    {
        public decimal Value { get; }

        public CalculatedDailyLimit(decimal value)
        {
            Value = Math.Round(value, 2, MidpointRounding.ToEven);
        }
    }
}