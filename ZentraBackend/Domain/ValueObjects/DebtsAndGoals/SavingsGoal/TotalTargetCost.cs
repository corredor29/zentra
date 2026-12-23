using System;

namespace Domain.ValueObjects.DebtsAndGoals.SavingsGoal
{
    public record TotalTargetCost
    {
        public decimal Value { get; }

        public TotalTargetCost(decimal value)
        {
            if (value <= 0)
                throw new ArgumentException("Total target cost must be greater than zero.");

            Value = Math.Round(value, 2, MidpointRounding.ToEven);
        }
    }
}