using System;

namespace Domain.ValueObjects.DebtsAndGoals.SavingsGoalMilestone
{
    public record MilestoneName
    {
        public string Value { get; }

        public MilestoneName(string value)
        {
            if (value is null)
                throw new ArgumentNullException(nameof(value));

            var trimmed = value.Trim();

            if (string.IsNullOrWhiteSpace(trimmed))
                throw new ArgumentException("Milestone name cannot be empty.");

            if (trimmed.Length > 80)
                throw new ArgumentException("Milestone name cannot exceed 80 characters.");

            Value = trimmed;
        }
    }
}