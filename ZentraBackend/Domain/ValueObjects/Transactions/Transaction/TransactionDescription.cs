using System;

namespace Domain.ValueObjects.Transactions.Transaction
{
    public record TransactionDescription
    {
        public string Value { get; }

        public TransactionDescription(string value)
        {
            if (value is null)
                throw new ArgumentNullException(nameof(value));

            var trimmed = value.Trim();

            if (string.IsNullOrWhiteSpace(trimmed))
                throw new ArgumentException("Transaction description cannot be empty.");

            if (trimmed.Length > 200)
                throw new ArgumentException("Transaction description cannot exceed 200 characters.");

            Value = trimmed;
        }
    }
}