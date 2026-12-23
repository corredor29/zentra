using System;

namespace Domain.ValueObjects.DebtsAndGoals.DebtType
{
    public record DebtTypeCode
    {
        public string Value { get; }

        public DebtTypeCode(string value)
        {
            if (value is null)
                throw new ArgumentNullException(nameof(value));

            var trimmed = value.Trim().ToUpperInvariant();

            if (string.IsNullOrWhiteSpace(trimmed))
                throw new ArgumentException("Debt type code cannot be empty.");

            if (trimmed.Length > 30)
                throw new ArgumentException("Debt type code cannot exceed 30 characters.");

            Value = trimmed;
        }
    }
}