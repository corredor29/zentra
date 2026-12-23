using System;

namespace Domain.ValueObjects.Productivity.Activity
{
    public record EstimatedDurationMinutes
    {
        public int Value { get; }

        public EstimatedDurationMinutes(int value)
        {
            if (value <= 0 || value > 1440)
                throw new ArgumentException("Estimated duration must be between 1 and 1440 minutes.");

            Value = value;
        }
    }
}