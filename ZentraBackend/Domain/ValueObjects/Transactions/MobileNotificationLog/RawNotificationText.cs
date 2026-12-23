using System;

namespace Domain.ValueObjects.Transactions.MobileNotificationLog
{
    public record RawNotificationText
    {
        public string Value { get; }

        public RawNotificationText(string value)
        {
            if (value is null)
                throw new ArgumentNullException(nameof(value));

            var trimmed = value.Trim();

            if (string.IsNullOrWhiteSpace(trimmed))
                throw new ArgumentException("Raw notification text cannot be empty.");

            Value = trimmed;
        }
    }
}