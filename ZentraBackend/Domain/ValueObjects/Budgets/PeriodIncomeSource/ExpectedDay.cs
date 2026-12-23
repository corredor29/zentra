using System;

namespace Domain.ValueObjects.Budgets.PeriodIncomeSource
{
    public record ExpectedDay
    {
        public int Value { get; }

        public ExpectedDay(int value)
        {
            if (value < 1 || value > 31)
                throw new ArgumentException("Expected day must be between 1 and 31.");

            Value = value;
        }
    }
}