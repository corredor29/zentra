using System;
using Domain.Common;
using Domain.ValueObjects.Budgets.DailySpendingSnapshot;

namespace Domain.Entities.Budgets
{
    public class DailySpendingSnapshot : BaseEntity
    {
        public Guid MonthlyPeriodId { get; private set; }
        public DateOnly SnapshotDate { get; private set; }
        public CalculatedDailyLimit CalculatedDailyLimit { get; private set; } = null!;
        public ActualSpentAmount ActualSpentThatDay { get; private set; } = null!;
        public CommittedPlannerAmount CommittedInPlanner { get; private set; } = null!;

        public MonthlyPeriod MonthlyPeriod { get; private set; } = null!;

        private DailySpendingSnapshot() { }

        public DailySpendingSnapshot(
            Guid monthlyPeriodId,
            DateOnly snapshotDate,
            CalculatedDailyLimit calculatedDailyLimit,
            ActualSpentAmount? actualSpentThatDay = null,
            CommittedPlannerAmount? committedInPlanner = null)
        {
            if (monthlyPeriodId == Guid.Empty)
                throw new ArgumentException("MonthlyPeriodId cannot be empty.", nameof(monthlyPeriodId));
            if (snapshotDate == default)
                throw new ArgumentException("SnapshotDate cannot be default.", nameof(snapshotDate));

            MonthlyPeriodId = monthlyPeriodId;
            SnapshotDate = snapshotDate;
            CalculatedDailyLimit = calculatedDailyLimit ?? throw new ArgumentNullException(nameof(calculatedDailyLimit));
            ActualSpentThatDay = actualSpentThatDay ?? new ActualSpentAmount(0m);
            CommittedInPlanner = committedInPlanner ?? new CommittedPlannerAmount(0m);
        }

        public void RecalculateSnapshot(
            CalculatedDailyLimit dailyLimit,
            ActualSpentAmount actualSpent,
            CommittedPlannerAmount committedAmount)
        {
            CalculatedDailyLimit = dailyLimit ?? throw new ArgumentNullException(nameof(dailyLimit));
            ActualSpentThatDay = actualSpent ?? throw new ArgumentNullException(nameof(actualSpent));
            CommittedInPlanner = committedAmount ?? throw new ArgumentNullException(nameof(committedAmount));
        }
    }
}