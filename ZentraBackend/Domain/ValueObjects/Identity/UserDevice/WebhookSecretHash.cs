using System;

namespace Domain.ValueObjects.Identity.UserDevice
{
    public record WebhookSecretHash
    {
        public string Value { get; }

        public WebhookSecretHash(string value)
        {
            if (value is null)
                throw new ArgumentNullException(nameof(value));

            if (string.IsNullOrWhiteSpace(value))
                throw new ArgumentException("Webhook secret hash cannot be empty.");

            if (value.Length > 255)
                throw new ArgumentException("Webhook secret hash cannot exceed 255 characters.");

            Value = value.Trim();
        }
    }
}