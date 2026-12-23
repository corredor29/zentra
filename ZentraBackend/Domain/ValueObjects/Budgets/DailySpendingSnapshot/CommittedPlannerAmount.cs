using System;

namespace Domain.ValueObjects.Budgets.DailySpendingSnapshot
{
    public record CommittedPlannerAmount
    {
        public decimal Value { get; }

        public CommittedPlannerAmount(decimal value)
        {
            if (value < 0)
                throw new ArgumentException("Committed planner amount cannot be negative.");

            Value = Math.Round(value, 2, MidpointRounding.ToEven);
        }
    }
}