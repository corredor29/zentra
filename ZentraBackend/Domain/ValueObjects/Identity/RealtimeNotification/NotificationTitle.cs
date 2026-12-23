using System;

namespace Domain.ValueObjects.Identity.RealtimeNotification
{
    public record NotificationTitle
    {
        public string Value { get; }

        public NotificationTitle(string value)
        {
            if (value is null)
                throw new ArgumentNullException(nameof(value));

            var trimmed = value.Trim();

            if (string.IsNullOrWhiteSpace(trimmed))
                throw new ArgumentException("Notification title cannot be empty.");

            if (trimmed.Length > 120)
                throw new ArgumentException("Notification title cannot exceed 120 characters.");

            Value = trimmed;
        }
    }
}