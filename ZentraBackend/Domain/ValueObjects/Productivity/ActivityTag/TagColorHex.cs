using System;
using System.Text.RegularExpressions;

namespace Domain.ValueObjects.Productivity.ActivityTag
{
    public record TagColorHex
    {
        public string Value { get; }

        public TagColorHex(string value)
        {
            if (value is null)
                throw new ArgumentNullException(nameof(value));

            var trimmed = value.Trim().ToUpperInvariant();

            if (!Regex.IsMatch(trimmed, @"^#[0-9A-F]{6}$"))
                throw new ArgumentException("TagColorHex must be a valid 7-character hex code (e.g., #6366F1).");

            Value = trimmed;
        }
    }
}