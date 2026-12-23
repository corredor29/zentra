using System;

namespace Domain.ValueObjects.Catalogs.Merchant
{
    public record MerchantName
    {
        public string Value { get; }

        public MerchantName(string value)
        {
            if (value is null)
                throw new ArgumentNullException(nameof(value));

            var trimmed = value.Trim();

            if (string.IsNullOrWhiteSpace(trimmed))
                throw new ArgumentException("Merchant name cannot be empty.");

            if (trimmed.Length > 120)
                throw new ArgumentException("Merchant name cannot exceed 120 characters.");

            Value = trimmed;
        }
    }
}