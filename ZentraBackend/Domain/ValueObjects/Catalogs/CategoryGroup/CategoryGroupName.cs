using System;

namespace Domain.ValueObjects.Catalogs.CategoryGroup
{
    public record CategoryGroupName
    {
        public string Value { get; }

        public CategoryGroupName(string value)
        {
            if (value is null)
                throw new ArgumentNullException(nameof(value));

            var trimmed = value.Trim();

            if (string.IsNullOrWhiteSpace(trimmed))
                throw new ArgumentException("Category group name cannot be empty.");

            if (trimmed.Length > 60)
                throw new ArgumentException("Category group name cannot exceed 60 characters.");

            Value = trimmed;
        }
    }
}