using System;

namespace Domain.ValueObjects.Simulations.SimulationParameterItem
{
    public record ParameterNumericValue
    {
        public decimal Value { get; }

        public ParameterNumericValue(decimal value)
        {
            Value = Math.Round(value, 2, MidpointRounding.ToEven);
        }
    }
}