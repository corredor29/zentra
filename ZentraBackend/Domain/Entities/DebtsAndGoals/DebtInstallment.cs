using System;
using Domain.Common;
using Domain.ValueObjects.DebtsAndGoals.DebtInstallment;

namespace Domain.Entities.DebtsAndGoals
{
    public class DebtInstallment : BaseEntity
    {
        public Guid DebtId { get; private set; }
        public InstallmentNumber InstallmentNumber { get; private set; } = null!;
        public DateOnly DueDate { get; private set; }
        public PrincipalPortion PrincipalPortion { get; private set; } = null!;
        public InterestPortion InterestPortion { get; private set; } = null!;
        public bool IsPaid { get; private set; }

        public Debt Debt { get; private set; } = null!;

        private DebtInstallment() { }

        public DebtInstallment(
            Guid debtId,
            InstallmentNumber installmentNumber,
            DateOnly dueDate,
            PrincipalPortion principalPortion,
            InterestPortion? interestPortion = null)
        {
            if (debtId == Guid.Empty)
                throw new ArgumentException("DebtId cannot be empty.", nameof(debtId));
            if (dueDate == default)
                throw new ArgumentException("DueDate cannot be default.", nameof(dueDate));

            DebtId = debtId;
            InstallmentNumber = installmentNumber ?? throw new ArgumentNullException(nameof(installmentNumber));
            DueDate = dueDate;
            PrincipalPortion = principalPortion ?? throw new ArgumentNullException(nameof(principalPortion));
            InterestPortion = interestPortion ?? new InterestPortion(0m);
            IsPaid = false;
        }

        public decimal TotalInstallmentAmount => PrincipalPortion.Value + InterestPortion.Value;

        public void MarkAsPaid() => IsPaid = true;

        public void RecalculatePortions(PrincipalPortion newPrincipal, InterestPortion newInterest)
        {
            if (IsPaid)
                throw new InvalidOperationException("Cannot recalculate an already paid installment.");

            PrincipalPortion = newPrincipal ?? throw new ArgumentNullException(nameof(newPrincipal));
            InterestPortion = newInterest ?? throw new ArgumentNullException(nameof(newInterest));
        }
    }
}