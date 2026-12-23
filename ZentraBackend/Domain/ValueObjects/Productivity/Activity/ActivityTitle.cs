using System;

namespace Domain.ValueObjects.Productivity.Activity
{
    public record ActivityTitle
    {
        public string Value { get; }

        public ActivityTitle(string value)
        {
            if (value is null)
                throw new ArgumentNullException(nameof(value));

            var trimmed = value.Trim();

            if (string.IsNullOrWhiteSpace(trimmed))
                throw new ArgumentException("Activity title cannot be empty.");

            if (trimmed.Length > 180)
                throw new ArgumentException("Activity title cannot exceed 180 characters.");

            Value = trimmed;
        }
    }
}