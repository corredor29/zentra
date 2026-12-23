using System;
using System.Text.RegularExpressions;

namespace Domain.ValueObjects.Budgets.Category
{
    public record ColorHex
    {
        public string Value { get; }

        public ColorHex(string value)
        {
            if (value is null)
                throw new ArgumentNullException(nameof(value));

            var trimmed = value.Trim().ToUpperInvariant();

            if (!Regex.IsMatch(trimmed, @"^#[0-9A-F]{6}$"))
                throw new ArgumentException("ColorHex must be a valid 7-character hex code (e.g., #3B82F6).");

            Value = trimmed;
        }
    }
}