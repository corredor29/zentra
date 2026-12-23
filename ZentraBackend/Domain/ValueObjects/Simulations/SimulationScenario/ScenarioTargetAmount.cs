using System;

namespace Domain.ValueObjects.Simulations.SimulationScenario
{
    public record ScenarioTargetAmount
    {
        public decimal Value { get; }

        public ScenarioTargetAmount(decimal value)
        {
            if (value <= 0)
                throw new ArgumentException("Scenario target amount must be greater than zero.");

            Value = Math.Round(value, 2, MidpointRounding.ToEven);
        }
    }
}