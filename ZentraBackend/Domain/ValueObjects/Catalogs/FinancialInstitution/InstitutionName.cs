using System;

namespace Domain.ValueObjects.Catalogs.FinancialInstitution
{
    public record InstitutionName
    {
        public string Value { get; }

        public InstitutionName(string value)
        {
            if (value is null)
                throw new ArgumentNullException(nameof(value));

            var trimmed = value.Trim();

            if (string.IsNullOrWhiteSpace(trimmed))
                throw new ArgumentException("Institution name cannot be empty.");

            if (trimmed.Length > 80)
                throw new ArgumentException("Institution name cannot exceed 80 characters.");

            Value = trimmed;
        }
    }
}