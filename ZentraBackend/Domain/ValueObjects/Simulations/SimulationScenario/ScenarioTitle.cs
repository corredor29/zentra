using System;

namespace Domain.ValueObjects.Simulations.SimulationScenario
{
    public record ScenarioTitle
    {
        public string Value { get; }

        public ScenarioTitle(string value)
        {
            if (value is null)
                throw new ArgumentNullException(nameof(value));

            var trimmed = value.Trim();

            if (string.IsNullOrWhiteSpace(trimmed))
                throw new ArgumentException("Scenario title cannot be empty.");

            if (trimmed.Length > 120)
                throw new ArgumentException("Scenario title cannot exceed 120 characters.");

            Value = trimmed;
        }
    }
}