using System;

namespace Domain.ValueObjects.Transactions.MobileNotificationLog
{
    public record ExtractedMerchantName
    {
        public string Value { get; }

        public ExtractedMerchantName(string value)
        {
            if (value is null)
                throw new ArgumentNullException(nameof(value));

            var trimmed = value.Trim();

            if (string.IsNullOrWhiteSpace(trimmed))
                throw new ArgumentException("Extracted merchant name cannot be empty.");

            if (trimmed.Length > 150)
                throw new ArgumentException("Extracted merchant name cannot exceed 150 characters.");

            Value = trimmed;
        }
    }
}