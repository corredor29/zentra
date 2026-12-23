using System;

namespace Domain.ValueObjects.Productivity.ActivitySubtask
{
    public record SubtaskDescription
    {
        public string Value { get; }

        public SubtaskDescription(string value)
        {
            if (value is null)
                throw new ArgumentNullException(nameof(value));

            var trimmed = value.Trim();

            if (string.IsNullOrWhiteSpace(trimmed))
                throw new ArgumentException("Subtask description cannot be empty.");

            if (trimmed.Length > 150)
                throw new ArgumentException("Subtask description cannot exceed 150 characters.");

            Value = trimmed;
        }
    }
}