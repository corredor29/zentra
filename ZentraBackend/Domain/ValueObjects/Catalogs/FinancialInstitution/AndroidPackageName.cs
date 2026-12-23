using System;

namespace Domain.ValueObjects.Catalogs.FinancialInstitution
{
    public record AndroidPackageName
    {
        public string Value { get; }

        public AndroidPackageName(string value)
        {
            if (value is null)
                throw new ArgumentNullException(nameof(value));

            var trimmed = value.Trim();

            if (string.IsNullOrWhiteSpace(trimmed))
                throw new ArgumentException("Android package name cannot be empty.");

            if (trimmed.Length > 120)
                throw new ArgumentException("Android package name cannot exceed 120 characters.");

            Value = trimmed;
        }
    }
}