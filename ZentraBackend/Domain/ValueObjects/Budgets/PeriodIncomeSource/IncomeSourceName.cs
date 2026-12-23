using System;

namespace Domain.ValueObjects.Budgets.PeriodIncomeSource
{
    public record IncomeSourceName
    {
        public string Value { get; }

        public IncomeSourceName(string value)
        {
            if (value is null)
                throw new ArgumentNullException(nameof(value));

            var trimmed = value.Trim();

            if (string.IsNullOrWhiteSpace(trimmed))
                throw new ArgumentException("Income source name cannot be empty.");

            if (trimmed.Length > 100)
                throw new ArgumentException("Income source name cannot exceed 100 characters.");

            Value = trimmed;
        }
    }
}