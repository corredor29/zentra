using System;

namespace Domain.ValueObjects.Catalogs.AccountType
{
    public record AccountTypeName
    {
        public string Value { get; }

        public AccountTypeName(string value)
        {
            if (value is null)
                throw new ArgumentNullException(nameof(value));

            var trimmed = value.Trim();

            if (string.IsNullOrWhiteSpace(trimmed))
                throw new ArgumentException("Account type name cannot be empty.");

            if (trimmed.Length > 60)
                throw new ArgumentException("Account type name cannot exceed 60 characters.");

            Value = trimmed;
        }
    }
}