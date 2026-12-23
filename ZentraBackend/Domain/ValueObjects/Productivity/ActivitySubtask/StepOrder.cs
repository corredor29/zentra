using System;

namespace Domain.ValueObjects.Productivity.ActivitySubtask
{
    public record StepOrder
    {
        public int Value { get; }

        public StepOrder(int value)
        {
            if (value < 1)
                throw new ArgumentException("Subtask step order must be 1 or greater.");

            Value = value;
        }
    }
}