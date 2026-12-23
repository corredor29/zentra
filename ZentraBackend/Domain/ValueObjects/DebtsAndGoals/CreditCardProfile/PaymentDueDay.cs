using System;

namespace Domain.ValueObjects.DebtsAndGoals.CreditCardProfile
{
    public record PaymentDueDay
    {
        public int Value { get; }

        public PaymentDueDay(int value)
        {
            if (value < 1 || value > 31)
                throw new ArgumentException("Payment due day must be between 1 and 31.");

            Value = value;
        }
    }
}