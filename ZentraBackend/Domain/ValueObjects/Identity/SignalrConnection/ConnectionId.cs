using System;

namespace Domain.ValueObjects.Identity.SignalrConnection
{
    public record ConnectionId
    {
        public string Value { get; }

        public ConnectionId(string value)
        {
            if (value is null)
                throw new ArgumentNullException(nameof(value));

            if (string.IsNullOrWhiteSpace(value))
                throw new ArgumentException("SignalR Connection ID cannot be empty.");

            if (value.Length > 120)
                throw new ArgumentException("SignalR Connection ID cannot exceed 120 characters.");

            Value = value.Trim();
        }
    }
}