using System;

namespace Domain.ValueObjects.Catalogs.FinancialAccount
{
    public record InitialBalance
    {
        public decimal Value { get; }

        public InitialBalance(decimal value)
        {
            Value = Math.Round(value, 2, MidpointRounding.ToEven);
        }
    }
}