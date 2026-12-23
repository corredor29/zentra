using System;

namespace Domain.ValueObjects.DebtsAndGoals.DebtType
{
    public record DebtTypeName
    {
        public string Value { get; }

        public DebtTypeName(string value)
        {
            if (value is null)
                throw new ArgumentNullException(nameof(value));

            var trimmed = value.Trim();

            if (string.IsNullOrWhiteSpace(trimmed))
                throw new ArgumentException("Debt type name cannot be empty.");

            if (trimmed.Length > 60)
                throw new ArgumentException("Debt type name cannot exceed 60 characters.");

            Value = trimmed;
        }
    }
}