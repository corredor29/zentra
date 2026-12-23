using System;

namespace Domain.ValueObjects.DebtsAndGoals.CreditCardProfile
{
    public record CreditLimit
    {
        public decimal Value { get; }

        public CreditLimit(decimal value)
        {
            if (value <= 0)
                throw new ArgumentException("Credit limit must be greater than zero.");

            Value = Math.Round(value, 2, MidpointRounding.ToEven);
        }
    }
}