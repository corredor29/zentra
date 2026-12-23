using System;

namespace Domain.ValueObjects.Budgets.BudgetReallocation
{
    public record ReallocationReason
    {
        public string Value { get; }

        public ReallocationReason(string value)
        {
            if (value is null)
                throw new ArgumentNullException(nameof(value));

            var trimmed = value.Trim();

            if (string.IsNullOrWhiteSpace(trimmed))
                throw new ArgumentException("Reallocation reason cannot be empty.");

            if (trimmed.Length > 150)
                throw new ArgumentException("Reallocation reason cannot exceed 150 characters.");

            Value = trimmed;
        }
    }
}