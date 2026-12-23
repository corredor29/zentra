using System;

namespace Domain.ValueObjects.DebtsAndGoals.Debt
{
    public record PrincipalAmount
    {
        public decimal Value { get; }

        public PrincipalAmount(decimal value)
        {
            if (value <= 0)
                throw new ArgumentException("Principal amount must be greater than zero.");

            Value = Math.Round(value, 2, MidpointRounding.ToEven);
        }
    }
}