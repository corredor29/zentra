using System;
using Domain.Common;
using Domain.Entities.Catalogs;
using Domain.ValueObjects.Budgets.PeriodIncomeSource;

namespace Domain.Entities.Budgets
{
    public class PeriodIncomeSource : BaseEntity
    {
        public Guid MonthlyPeriodId { get; private set; }
        public Guid TargetAccountId { get; private set; }
        public IncomeSourceName SourceName { get; private set; } = null!;
        public ExpectedIncomeAmount ExpectedAmount { get; private set; } = null!;
        public ExpectedDay ExpectedDay { get; private set; } = null!;
        public bool IsConfirmed { get; private set; }

        public MonthlyPeriod MonthlyPeriod { get; private set; } = null!;
        public FinancialAccount TargetAccount { get; private set; } = null!;

        private PeriodIncomeSource() { }

        public PeriodIncomeSource(
            Guid monthlyPeriodId,
            Guid targetAccountId,
            IncomeSourceName sourceName,
            ExpectedIncomeAmount expectedAmount,
            ExpectedDay expectedDay)
        {
            if (monthlyPeriodId == Guid.Empty)
                throw new ArgumentException("MonthlyPeriodId cannot be empty.", nameof(monthlyPeriodId));
            if (targetAccountId == Guid.Empty)
                throw new ArgumentException("TargetAccountId cannot be empty.", nameof(targetAccountId));

            MonthlyPeriodId = monthlyPeriodId;
            TargetAccountId = targetAccountId;
            SourceName = sourceName ?? throw new ArgumentNullException(nameof(sourceName));
            ExpectedAmount = expectedAmount ?? throw new ArgumentNullException(nameof(expectedAmount));
            ExpectedDay = expectedDay ?? throw new ArgumentNullException(nameof(expectedDay));
            IsConfirmed = false;
        }

        public void MarkAsConfirmed() => IsConfirmed = true;

        public void UpdateExpectedIncome(ExpectedIncomeAmount newAmount, ExpectedDay newDay)
        {
            ExpectedAmount = newAmount ?? throw new ArgumentNullException(nameof(newAmount));
            ExpectedDay = newDay ?? throw new ArgumentNullException(nameof(newDay));
        }
    }
}