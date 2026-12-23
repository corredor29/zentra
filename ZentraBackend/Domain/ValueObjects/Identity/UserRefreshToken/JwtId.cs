using System;

namespace Domain.ValueObjects.Identity.UserRefreshToken
{
    public record JwtId
    {
        public string Value { get; }

        public JwtId(string value)
        {
            if (value is null)
                throw new ArgumentNullException(nameof(value));

            if (string.IsNullOrWhiteSpace(value))
                throw new ArgumentException("JWT ID (JTI) cannot be empty.");

            if (value.Length > 100)
                throw new ArgumentException("JWT ID cannot exceed 100 characters.");

            Value = value.Trim();
        }
    }
}