using System;

namespace Domain.ValueObjects.Budgets.MonthlyPeriod
{
    public record PeriodYear
    {
        public int Value { get; }

        public PeriodYear(int value)
        {
            if (value < 2000 || value > 2100)
                throw new ArgumentException("Period year must be between 2000 and 2100.");

            Value = value;
        }
    }
}