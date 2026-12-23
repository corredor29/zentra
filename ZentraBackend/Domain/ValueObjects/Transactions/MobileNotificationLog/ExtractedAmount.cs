using System;

namespace Domain.ValueObjects.Transactions.MobileNotificationLog
{
    public record ExtractedAmount
    {
        public decimal Value { get; }

        public ExtractedAmount(decimal value)
        {
            if (value <= 0)
                throw new ArgumentException("Extracted amount must be greater than zero.");

            Value = Math.Round(value, 2, MidpointRounding.ToEven);
        }
    }
}