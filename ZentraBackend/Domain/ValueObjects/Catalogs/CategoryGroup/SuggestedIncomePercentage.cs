using System;

namespace Domain.ValueObjects.Catalogs.CategoryGroup
{
    public record SuggestedIncomePercentage
    {
        public decimal Value { get; }

        public SuggestedIncomePercentage(decimal value)
        {
            if (value < 0 || value > 100)
                throw new ArgumentException("Suggested income percentage must be between 0 and 100.");

            Value = Math.Round(value, 2);
        }
    }
}