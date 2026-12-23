using System;

namespace Domain.ValueObjects.DebtsAndGoals.SavingsGoalMilestone
{
    public record MilestoneTargetAmount
    {
        public decimal Value { get; }

        public MilestoneTargetAmount(decimal value)
        {
            if (value <= 0)
                throw new ArgumentException("Milestone target amount must be greater than zero.");

            Value = Math.Round(value, 2, MidpointRounding.ToEven);
        }
    }
}