using System;

namespace Domain.ValueObjects.DebtsAndGoals.CreditCardProfile
{
    public record BillingCutoffDay
    {
        public int Value { get; }

        public BillingCutoffDay(int value)
        {
            if (value < 1 || value > 31)
                throw new ArgumentException("Billing cutoff day must be between 1 and 31.");

            Value = value;
        }
    }
}