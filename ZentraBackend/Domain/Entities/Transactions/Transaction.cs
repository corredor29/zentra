using System;
using Domain.Common;
using Domain.Entities.Budgets;
using Domain.Entities.Catalogs;
using Domain.ValueObjects.Transactions.Transaction;

namespace Domain.Entities.Transactions
{
    public class Transaction : BaseEntity
    {
        public Guid MonthlyPeriodId { get; private set; }
        public Guid FinancialAccountId { get; private set; }
        public Guid? MerchantId { get; private set; }
        public TransactionDescription Description { get; private set; } = null!;
        public TransactionTotalAmount TotalAmount { get; private set; } = null!;
        public bool IsInflow { get; private set; }
        public DateTimeOffset OccurredAt { get; private set; }

        public MonthlyPeriod MonthlyPeriod { get; private set; } = null!;
        public FinancialAccount FinancialAccount { get; private set; } = null!;
        public Merchant? Merchant { get; private set; }

        private Transaction() { }

        public Transaction(
            Guid monthlyPeriodId,
            Guid financialAccountId,
            TransactionDescription description,
            TransactionTotalAmount totalAmount,
            bool isInflow,
            Guid? merchantId = null,
            DateTimeOffset? occurredAt = null)
        {
            if (monthlyPeriodId == Guid.Empty)
                throw new ArgumentException("MonthlyPeriodId cannot be empty.", nameof(monthlyPeriodId));
            if (financialAccountId == Guid.Empty)
                throw new ArgumentException("FinancialAccountId cannot be empty.", nameof(financialAccountId));

            MonthlyPeriodId = monthlyPeriodId;
            FinancialAccountId = financialAccountId;
            MerchantId = merchantId;
            Description = description ?? throw new ArgumentNullException(nameof(description));
            TotalAmount = totalAmount ?? throw new ArgumentNullException(nameof(totalAmount));
            IsInflow = isInflow;
            OccurredAt = occurredAt ?? DateTimeOffset.UtcNow;
        }

        public void AssignMerchant(Guid merchantId)
        {
            if (merchantId == Guid.Empty)
                throw new ArgumentException("MerchantId cannot be empty.", nameof(merchantId));

            MerchantId = merchantId;
        }
    }
}