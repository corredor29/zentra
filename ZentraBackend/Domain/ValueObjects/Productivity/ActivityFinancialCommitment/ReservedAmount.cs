using System;

namespace Domain.ValueObjects.Productivity.ActivityFinancialCommitment
{
    public record ReservedAmount
    {
        public decimal Value { get; }

        public ReservedAmount(decimal value)
        {
            if (value <= 0)
                throw new ArgumentException("Reserved financial amount must be greater than zero.");

            Value = Math.Round(value, 2, MidpointRounding.ToEven);
        }
    }
}