using System;

namespace Domain.ValueObjects.Identity.RealtimeNotification
{
    public record NotificationEventType
    {
        public string Value { get; }

        public NotificationEventType(string value)
        {
            if (value is null)
                throw new ArgumentNullException(nameof(value));

            var trimmed = value.Trim().ToUpperInvariant();

            if (string.IsNullOrWhiteSpace(trimmed))
                throw new ArgumentException("Notification event type cannot be empty.");

            if (trimmed.Length > 50)
                throw new ArgumentException("Notification event type cannot exceed 50 characters.");

            Value = trimmed;
        }
    }
}