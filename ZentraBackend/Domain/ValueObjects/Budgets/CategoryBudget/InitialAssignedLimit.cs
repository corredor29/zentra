using System;

namespace Domain.ValueObjects.Budgets.CategoryBudget
{
    public record InitialAssignedLimit
    {
        public decimal Value { get; }

        public InitialAssignedLimit(decimal value)
        {
            if (value < 0)
                throw new ArgumentException("Initial assigned limit cannot be negative.");

            Value = Math.Round(value, 2, MidpointRounding.ToEven);
        }
    }
}