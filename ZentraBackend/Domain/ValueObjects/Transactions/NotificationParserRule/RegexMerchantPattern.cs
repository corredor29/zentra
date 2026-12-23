using System;

namespace Domain.ValueObjects.Transactions.NotificationParserRule
{
    public record RegexMerchantPattern
    {
        public string Value { get; }

        public RegexMerchantPattern(string value)
        {
            if (value is null)
                throw new ArgumentNullException(nameof(value));

            var trimmed = value.Trim();

            if (string.IsNullOrWhiteSpace(trimmed))
                throw new ArgumentException("Regex merchant pattern cannot be empty.");

            if (trimmed.Length > 250)
                throw new ArgumentException("Regex merchant pattern cannot exceed 250 characters.");

            Value = trimmed;
        }
    }
}