using System;

namespace Domain.ValueObjects.Identity.User
{
    public record PreferredCurrency
    {
        public string Value { get; }

        public PreferredCurrency(string value)
        {
            if (value is null)
                throw new ArgumentNullException(nameof(value));

            var trimmed = value.Trim().ToUpperInvariant();

            if (trimmed.Length < 3 || trimmed.Length > 10)
                throw new ArgumentException("Preferred currency must be between 3 and 10 characters (e.g., COP, USD).");

            Value = trimmed;
        }
    }
}