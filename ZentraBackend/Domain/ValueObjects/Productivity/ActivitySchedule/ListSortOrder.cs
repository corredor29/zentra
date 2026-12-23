using System;

namespace Domain.ValueObjects.Productivity.ActivitySchedule
{
    public record ListSortOrder
    {
        public int Value { get; }

        public ListSortOrder(int value)
        {
            if (value < 1)
                throw new ArgumentException("List sort order must be 1 or greater.");

            Value = value;
        }
    }
}