using System;

namespace Domain.ValueObjects.Budgets.MonthlyPeriod
{
    public record PeriodMonth
    {
        public int Value { get; }

        public PeriodMonth(int value)
        {
            if (value < 1 || value > 12)
                throw new ArgumentException("Period month must be between 1 and 12.");

            Value = value;
        }
    }
}