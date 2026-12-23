using System;

namespace Domain.ValueObjects.Budgets.BudgetReallocation
{
    public record MovedAmount
    {
        public decimal Value { get; }

        public MovedAmount(decimal value)
        {
            if (value <= 0)
                throw new ArgumentException("Moved amount must be greater than zero.");

            Value = Math.Round(value, 2, MidpointRounding.ToEven);
        }
    }
}