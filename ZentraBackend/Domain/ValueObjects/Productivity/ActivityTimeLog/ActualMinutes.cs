using System;

namespace Domain.ValueObjects.Productivity.ActivityTimeLog
{
    public record ActualMinutes
    {
        public int Value { get; }

        public ActualMinutes(int value)
        {
            if (value <= 0)
                throw new ArgumentException("Actual logged minutes must be greater than zero.");

            Value = value;
        }
    }
}