using System;

namespace Domain.ValueObjects.Budgets.Category
{
    public record CategoryName
    {
        public string Value { get; }

        public CategoryName(string value)
        {
            if (value is null)
                throw new ArgumentNullException(nameof(value));

            var trimmed = value.Trim();

            if (string.IsNullOrWhiteSpace(trimmed))
                throw new ArgumentException("Category name cannot be empty.");

            if (trimmed.Length > 80)
                throw new ArgumentException("Category name cannot exceed 80 characters.");

            Value = trimmed;
        }
    }
}