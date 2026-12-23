using System;

namespace Domain.ValueObjects.DebtsAndGoals.SavingsGoal
{
    public record PriorityOrder
    {
        public int Value { get; }

        public PriorityOrder(int value)
        {
            if (value < 1)
                throw new ArgumentException("Priority order must be 1 or greater.");

            Value = value;
        }
    }
}