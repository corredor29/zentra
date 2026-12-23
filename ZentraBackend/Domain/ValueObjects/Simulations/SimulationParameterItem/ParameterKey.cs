using System;

namespace Domain.ValueObjects.Simulations.SimulationParameterItem
{
    public record ParameterKey
    {
        public string Value { get; }

        public ParameterKey(string value)
        {
            if (value is null)
                throw new ArgumentNullException(nameof(value));

            var trimmed = value.Trim().ToUpperInvariant();

            if (string.IsNullOrWhiteSpace(trimmed))
                throw new ArgumentException("Parameter key cannot be empty.");

            if (trimmed.Length > 60)
                throw new ArgumentException("Parameter key cannot exceed 60 characters.");

            Value = trimmed;
        }
    }
}