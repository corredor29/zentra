using System;

namespace Domain.ValueObjects.Identity.User
{
    public record PasswordHash
    {
        public string Value { get; }

        public PasswordHash(string value)
        {
            if (value is null)
                throw new ArgumentNullException(nameof(value));

            if (string.IsNullOrWhiteSpace(value))
                throw new ArgumentException("Password hash cannot be empty.");

            if (value.Length > 255)
                throw new ArgumentException("Password hash cannot exceed 255 characters.");

            Value = value.Trim();
        }
    }
}