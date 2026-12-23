using System;

namespace Domain.ValueObjects.Simulations.SimulationScenario
{
    public record RequiredMonthlySaving
    {
        public decimal Value { get; }

        public RequiredMonthlySaving(decimal value)
        {
            if (value < 0)
                throw new ArgumentException("Required monthly saving cannot be negative.");

            Value = Math.Round(value, 2, MidpointRounding.ToEven);
        }
    }
}