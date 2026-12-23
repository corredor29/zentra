using System;

namespace Domain.ValueObjects.Identity.UserRefreshToken
{
    public record ExpiresAt
    {
        public DateTimeOffset Value { get; }

        public ExpiresAt(DateTimeOffset value)
        {
            if (value == default)
                throw new ArgumentException("Expiration date cannot be default.");

            Value = value;
        }
    }
}