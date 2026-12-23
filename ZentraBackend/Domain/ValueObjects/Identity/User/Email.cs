using System;
using System.Text.RegularExpressions;

namespace Domain.ValueObjects.Identity.User
{
    public record Email
    {
        public string Value { get; }

        public Email(string value)
        {
            if (value is null)
                throw new ArgumentNullException(nameof(value));

            var trimmed = value.Trim().ToLowerInvariant();

            if (string.IsNullOrWhiteSpace(trimmed))
                throw new ArgumentException("Email cannot be empty.");

            if (trimmed.Length > 150)
                throw new ArgumentException("Email cannot exceed 150 characters.");

            if (!Regex.IsMatch(trimmed, @"^[^@\s]+@[^@\s]+\.[^@\s]+$"))
                throw new ArgumentException("Email format is invalid.");

            Value = trimmed;
        }
    }
}