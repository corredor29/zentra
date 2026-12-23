using System;

namespace Domain.ValueObjects.Catalogs.AccountType
{
    public record AccountTypeCode
    {
        public string Value { get; }

        public AccountTypeCode(string value)
        {
            if (value is null)
                throw new ArgumentNullException(nameof(value));

            var trimmed = value.Trim().ToUpperInvariant();

            if (string.IsNullOrWhiteSpace(trimmed))
                throw new ArgumentException("Account type code cannot be empty.");

            if (trimmed.Length > 30)
                throw new ArgumentException("Account type code cannot exceed 30 characters.");

            Value = trimmed;
        }
    }
}