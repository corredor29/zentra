using System;

namespace Domain.ValueObjects.Productivity.ActivitySchedule
{
    public record ScheduledDayOfWeek
    {
        public int Value { get; }

        public ScheduledDayOfWeek(int value)
        {
            if (value < 1 || value > 7)
                throw new ArgumentException("Scheduled day of week must be between 1 (Monday) and 7 (Sunday).");

            Value = value;
        }
    }
}