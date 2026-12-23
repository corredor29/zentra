using System;
using Domain.Common;
using Domain.ValueObjects.DebtsAndGoals.SavingsGoalMilestone;

namespace Domain.Entities.DebtsAndGoals
{
    public class SavingsGoalMilestone : BaseEntity
    {
        public Guid SavingsGoalId { get; private set; }
        public MilestoneName MilestoneName { get; private set; } = null!;
        public MilestoneTargetAmount TargetAmount { get; private set; } = null!;
        public DateTimeOffset? ReachedAt { get; private set; }

        public SavingsGoal SavingsGoal { get; private set; } = null!;

        private SavingsGoalMilestone() { }

        public SavingsGoalMilestone(
            Guid savingsGoalId,
            MilestoneName milestoneName,
            MilestoneTargetAmount targetAmount)
        {
            if (savingsGoalId == Guid.Empty)
                throw new ArgumentException("SavingsGoalId cannot be empty.", nameof(savingsGoalId));

            SavingsGoalId = savingsGoalId;
            MilestoneName = milestoneName ?? throw new ArgumentNullException(nameof(milestoneName));
            TargetAmount = targetAmount ?? throw new ArgumentNullException(nameof(targetAmount));
        }

        public void MarkAsReached()
        {
            if (ReachedAt is null)
                ReachedAt = DateTimeOffset.UtcNow;
        }
    }
}