using System;

namespace Domain.ValueObjects.Budgets.Category
{
    public record IconName
    {
        public string Value { get; }

        public IconName(string value)
        {
            if (value is null)
                throw new ArgumentNullException(nameof(value));

            var trimmed = value.Trim();

            if (string.IsNullOrWhiteSpace(trimmed))
                throw new ArgumentException("Icon name cannot be empty.");

            if (trimmed.Length > 50)
                throw new ArgumentException("Icon name cannot exceed 50 characters.");

            Value = trimmed;
        }
    }
}