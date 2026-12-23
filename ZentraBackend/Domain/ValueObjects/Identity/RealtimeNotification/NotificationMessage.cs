using System;

namespace Domain.ValueObjects.Identity.RealtimeNotification
{
    public record NotificationMessage
    {
        public string Value { get; }

        public NotificationMessage(string value)
        {
            if (value is null)
                throw new ArgumentNullException(nameof(value));

            var trimmed = value.Trim();

            if (string.IsNullOrWhiteSpace(trimmed))
                throw new ArgumentException("Notification message cannot be empty.");

            if (trimmed.Length > 300)
                throw new ArgumentException("Notification message cannot exceed 300 characters.");

            Value = trimmed;
        }
    }
}