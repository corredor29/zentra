using System;

namespace Domain.ValueObjects.Budgets.CategoryBudget
{
    public record AlertThresholdPercent
    {
        public int Value { get; }

        public AlertThresholdPercent(int value)
        {
            if (value < 1 || value > 100)
                throw new ArgumentException("Alert threshold percent must be between 1 and 100.");

            Value = value;
        }
    }
}