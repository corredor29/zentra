using System;

namespace Domain.ValueObjects.Identity.User
{
    public record TimezoneId
    {
        public string Value { get; }

        public TimezoneId(string value)
        {
            if (value is null)
                throw new ArgumentNullException(nameof(value));

            var trimmed = value.Trim();

            if (string.IsNullOrWhiteSpace(trimmed))
                throw new ArgumentException("Timezone ID cannot be empty.");

            if (trimmed.Length > 60)
                throw new ArgumentException("Timezone ID cannot exceed 60 characters.");

            Value = trimmed;
        }
    }
}