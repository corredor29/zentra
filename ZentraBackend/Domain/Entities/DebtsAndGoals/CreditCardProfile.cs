using System;
using Domain.Entities.Catalogs;
using Domain.ValueObjects.DebtsAndGoals.CreditCardProfile;

namespace Domain.Entities.DebtsAndGoals
{
    public class CreditCardProfile
    {
        public Guid DebtId { get; private set; }
        public Guid FinancialAccountId { get; private set; }
        public CreditLimit CreditLimit { get; private set; } = null!;
        public BillingCutoffDay BillingCutoffDay { get; private set; } = null!;
        public PaymentDueDay PaymentDueDay { get; private set; } = null!;

        public Debt Debt { get; private set; } = null!;
        public FinancialAccount FinancialAccount { get; private set; } = null!;

        private CreditCardProfile() { }

        public CreditCardProfile(
            Guid debtId,
            Guid financialAccountId,
            CreditLimit creditLimit,
            BillingCutoffDay billingCutoffDay,
            PaymentDueDay paymentDueDay)
        {
            if (debtId == Guid.Empty)
                throw new ArgumentException("DebtId cannot be empty.", nameof(debtId));
            if (financialAccountId == Guid.Empty)
                throw new ArgumentException("FinancialAccountId cannot be empty.", nameof(financialAccountId));

            DebtId = debtId;
            FinancialAccountId = financialAccountId;
            CreditLimit = creditLimit ?? throw new ArgumentNullException(nameof(creditLimit));
            BillingCutoffDay = billingCutoffDay ?? throw new ArgumentNullException(nameof(billingCutoffDay));
            PaymentDueDay = paymentDueDay ?? throw new ArgumentNullException(nameof(paymentDueDay));
        }

        public void UpdateCardTerms(CreditLimit newLimit, BillingCutoffDay cutoffDay, PaymentDueDay dueDay)
        {
            CreditLimit = newLimit ?? throw new ArgumentNullException(nameof(newLimit));
            BillingCutoffDay = cutoffDay ?? throw new ArgumentNullException(nameof(cutoffDay));
            PaymentDueDay = dueDay ?? throw new ArgumentNullException(nameof(dueDay));
        }
    }
}