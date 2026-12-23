using System;

namespace Domain.ValueObjects.Identity.RealtimeNotification
{
    public record ReadAt
    {
        public DateTimeOffset Value { get; }

        public ReadAt(DateTimeOffset value)
        {
            if (value == default)
                throw new ArgumentException("ReadAt date cannot be default.");

            Value = value;
        }
    }
}