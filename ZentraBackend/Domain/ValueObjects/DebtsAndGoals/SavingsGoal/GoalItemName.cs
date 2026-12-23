using System;

namespace Domain.ValueObjects.DebtsAndGoals.SavingsGoal
{
    public record GoalItemName
    {
        public string Value { get; }

        public GoalItemName(string value)
        {
            if (value is null)
                throw new ArgumentNullException(nameof(value));

            var trimmed = value.Trim();

            if (string.IsNullOrWhiteSpace(trimmed))
                throw new ArgumentException("Savings goal item name cannot be empty.");

            if (trimmed.Length > 150)
                throw new ArgumentException("Savings goal item name cannot exceed 150 characters.");

            Value = trimmed;
        }
    }
}