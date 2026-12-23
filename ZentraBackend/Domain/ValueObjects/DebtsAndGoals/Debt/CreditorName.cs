using System;

namespace Domain.ValueObjects.DebtsAndGoals.Debt
{
    public record CreditorName
    {
        public string Value { get; }

        public CreditorName(string value)
        {
            if (value is null)
                throw new ArgumentNullException(nameof(value));

            var trimmed = value.Trim();

            if (string.IsNullOrWhiteSpace(trimmed))
                throw new ArgumentException("Creditor name cannot be empty.");

            if (trimmed.Length > 120)
                throw new ArgumentException("Creditor name cannot exceed 120 characters.");

            Value = trimmed;
        }
    }
}