using System;

namespace Domain.ValueObjects.Simulations.SimulationScenario
{
    public record SimulatedMonths
    {
        public int Value { get; }

        public SimulatedMonths(int value)
        {
            if (value < 1)
                throw new ArgumentException("Simulated months must be at least 1.");

            Value = value;
        }
    }
}