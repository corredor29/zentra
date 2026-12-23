using System;

namespace Domain.ValueObjects.Catalogs.FinancialAccount
{
    public record AccountName
    {
        public string Value { get; }

        public AccountName(string value)
        {
            if (value is null)
                throw new ArgumentNullException(nameof(value));

            var trimmed = value.Trim();

            if (string.IsNullOrWhiteSpace(trimmed))
                throw new ArgumentException("Financial account name cannot be empty.");

            if (trimmed.Length > 80)
                throw new ArgumentException("Financial account name cannot exceed 80 characters.");

            Value = trimmed;
        }
    }
}