using System;

namespace Domain.ValueObjects.Budgets.MonthlyPeriod
{
    public record DailyMaxWorkMinutes
    {
        public int Value { get; }

        public DailyMaxWorkMinutes(int value)
        {
            if (value <= 0 || value > 1440)
                throw new ArgumentException("Daily max work minutes must be between 1 and 1440 (24 hours).");

            Value = value;
        }
    }
}