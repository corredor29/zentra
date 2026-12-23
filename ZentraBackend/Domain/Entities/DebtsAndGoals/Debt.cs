using System;
using Domain.Common;
using Domain.Entities.Identity;
using Domain.ValueObjects.DebtsAndGoals.Debt;

namespace Domain.Entities.DebtsAndGoals
{
    public class Debt : BaseEntity
    {
        public Guid UserId { get; private set; }
        public Guid DebtTypeId { get; private set; }
        public CreditorName CreditorName { get; private set; } = null!;
        public PrincipalAmount PrincipalAmount { get; private set; } = null!;
        public InterestRateMonthly InterestRateMonthly { get; private set; } = null!;
        public bool IsSettled { get; private set; }
        public DateTimeOffset CreatedAt { get; private set; }

        public User User { get; private set; } = null!;
        public DebtType DebtType { get; private set; } = null!;

        private Debt() { }

        public Debt(
            Guid userId,
            Guid debtTypeId,
            CreditorName creditorName,
            PrincipalAmount principalAmount,
            InterestRateMonthly? interestRateMonthly = null)
        {
            if (userId == Guid.Empty)
                throw new ArgumentException("UserId cannot be empty.", nameof(userId));
            if (debtTypeId == Guid.Empty)
                throw new ArgumentException("DebtTypeId cannot be empty.", nameof(debtTypeId));

            UserId = userId;
            DebtTypeId = debtTypeId;
            CreditorName = creditorName ?? throw new ArgumentNullException(nameof(creditorName));
            PrincipalAmount = principalAmount ?? throw new ArgumentNullException(nameof(principalAmount));
            InterestRateMonthly = interestRateMonthly ?? new InterestRateMonthly(0m);
            IsSettled = false;
            CreatedAt = DateTimeOffset.UtcNow;
        }

        public void MarkAsSettled() => IsSettled = true;
        public void ReopenDebt() => IsSettled = false;
    }
}