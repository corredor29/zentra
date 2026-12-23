using System;

namespace Domain.ValueObjects.Productivity.Activity
{
    public record DetailedNotes
    {
        public string Value { get; }

        public DetailedNotes(string value)
        {
            if (value is null)
                throw new ArgumentNullException(nameof(value));

            Value = value.Trim();
        }
    }
}