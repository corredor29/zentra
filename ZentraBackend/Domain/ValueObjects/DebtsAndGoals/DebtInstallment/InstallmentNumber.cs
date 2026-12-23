using System;

namespace Domain.ValueObjects.DebtsAndGoals.DebtInstallment
{
    public record InstallmentNumber
    {
        public int Value { get; }

        public InstallmentNumber(int value)
        {
            if (value < 1)
                throw new ArgumentException("Installment number must be at least 1.");

            Value = value;
        }
    }
}