using System;

namespace Domain.ValueObjects.DebtsAndGoals.DebtInstallment
{
    public record PrincipalPortion
    {
        public decimal Value { get; }

        public PrincipalPortion(decimal value)
        {
            if (value < 0)
                throw new ArgumentException("Principal portion cannot be negative.");

            Value = Math.Round(value, 2, MidpointRounding.ToEven);
        }
    }
}