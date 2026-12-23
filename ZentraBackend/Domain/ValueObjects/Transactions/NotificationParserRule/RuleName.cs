using System;

namespace Domain.ValueObjects.Transactions.NotificationParserRule
{
    public record RuleName
    {
        public string Value { get; }

        public RuleName(string value)
        {
            if (value is null)
                throw new ArgumentNullException(nameof(value));

            var trimmed = value.Trim();

            if (string.IsNullOrWhiteSpace(trimmed))
                throw new ArgumentException("Rule name cannot be empty.");

            if (trimmed.Length > 80)
                throw new ArgumentException("Rule name cannot exceed 80 characters.");

            Value = trimmed;
        }
    }
}