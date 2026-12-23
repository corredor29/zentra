using System;

namespace Domain.ValueObjects.DebtsAndGoals.DebtInstallment
{
    public record InterestPortion
    {
        public decimal Value { get; }

        public InterestPortion(decimal value)
        {
            if (value < 0)
                throw new ArgumentException("Interest portion cannot be negative.");

            Value = Math.Round(value, 2, MidpointRounding.ToEven);
        }
    }
}