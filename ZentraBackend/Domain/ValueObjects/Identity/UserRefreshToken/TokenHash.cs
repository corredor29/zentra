using System;

namespace Domain.ValueObjects.Identity.UserRefreshToken
{
    public record TokenHash
    {
        public string Value { get; }

        public TokenHash(string value)
        {
            if (value is null)
                throw new ArgumentNullException(nameof(value));

            if (string.IsNullOrWhiteSpace(value))
                throw new ArgumentException("Token hash cannot be empty.");

            if (value.Length > 255)
                throw new ArgumentException("Token hash cannot exceed 255 characters.");

            Value = value.Trim();
        }
    }
}