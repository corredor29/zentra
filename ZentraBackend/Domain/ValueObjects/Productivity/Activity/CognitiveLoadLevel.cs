using System;

namespace Domain.ValueObjects.Productivity.Activity
{
    public record CognitiveLoadLevel
    {
        public int Value { get; }

        public CognitiveLoadLevel(int value)
        {
            if (value < 1 || value > 3)
                throw new ArgumentException("Cognitive load level must be 1 (Low), 2 (Medium), or 3 (High).");

            Value = value;
        }
    }
}