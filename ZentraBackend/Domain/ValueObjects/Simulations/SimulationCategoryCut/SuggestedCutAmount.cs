using System;

namespace Domain.ValueObjects.Simulations.SimulationCategoryCut
{
    public record SuggestedCutAmount
    {
        public decimal Value { get; }

        public SuggestedCutAmount(decimal value)
        {
            if (value <= 0)
                throw new ArgumentException("Suggested cut amount must be greater than zero.");

            Value = Math.Round(value, 2, MidpointRounding.ToEven);
        }
    }
}