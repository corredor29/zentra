using System;

namespace Domain.ValueObjects.Productivity.ActivityTag
{
    public record TagName
    {
        public string Value { get; }

        public TagName(string value)
        {
            if (value is null)
                throw new ArgumentNullException(nameof(value));

            var trimmed = value.Trim();

            if (string.IsNullOrWhiteSpace(trimmed))
                throw new ArgumentException("Tag name cannot be empty.");

            if (trimmed.Length > 50)
                throw new ArgumentException("Tag name cannot exceed 50 characters.");

            Value = trimmed;
        }
    }
}