using System;

namespace Domain.ValueObjects.Identity.User
{
    public record FullName
    {
        public string Value { get; }

        public FullName(string value)
        {
            if (value is null)
                throw new ArgumentNullException(nameof(value));

            var trimmed = value.Trim();

            if (trimmed.Length < 2)
                throw new ArgumentException("Full name must be at least 2 characters long.");

            if (trimmed.Length > 120)
                throw new ArgumentException("Full name cannot exceed 120 characters.");

            Value = trimmed;
        }
    }
}