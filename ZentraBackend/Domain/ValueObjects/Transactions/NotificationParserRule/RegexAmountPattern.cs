using System;

namespace Domain.ValueObjects.Transactions.NotificationParserRule
{
    public record RegexAmountPattern
    {
        public string Value { get; }

        public RegexAmountPattern(string value)
        {
            if (value is null)
                throw new ArgumentNullException(nameof(value));

            var trimmed = value.Trim();

            if (string.IsNullOrWhiteSpace(trimmed))
                throw new ArgumentException("Regex amount pattern cannot be empty.");

            if (trimmed.Length > 250)
                throw new ArgumentException("Regex amount pattern cannot exceed 250 characters.");

            Value = trimmed;
        }
    }
}