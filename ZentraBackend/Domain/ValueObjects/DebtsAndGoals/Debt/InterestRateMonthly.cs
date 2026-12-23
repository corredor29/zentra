using System;

namespace Domain.ValueObjects.DebtsAndGoals.Debt
{
    public record InterestRateMonthly
    {
        public decimal Value { get; }

        public InterestRateMonthly(decimal value)
        {
            if (value < 0 || value > 100)
                throw new ArgumentException("Monthly interest rate must be between 0 and 100.");

            Value = Math.Round(value, 2);
        }
    }
}