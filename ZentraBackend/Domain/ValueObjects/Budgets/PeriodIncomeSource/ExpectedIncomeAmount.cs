using System;

namespace Domain.ValueObjects.Budgets.PeriodIncomeSource
{
    public record ExpectedIncomeAmount
    {
        public decimal Value { get; }

        public ExpectedIncomeAmount(decimal value)
        {
            if (value <= 0)
                throw new ArgumentException("Expected income amount must be greater than zero.");

            Value = Math.Round(value, 2, MidpointRounding.ToEven);
        }
    }
}