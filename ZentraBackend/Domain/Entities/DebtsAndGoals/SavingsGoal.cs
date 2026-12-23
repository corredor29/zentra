using System;
using Domain.Common;
using Domain.Entities.Catalogs;
using Domain.Entities.Identity;
using Domain.ValueObjects.DebtsAndGoals.SavingsGoal;

namespace Domain.Entities.DebtsAndGoals
{
    public class SavingsGoal : BaseEntity
    {
        public Guid UserId { get; private set; }
        public Guid HoldingAccountId { get; private set; }
        public GoalItemName ItemName { get; private set; } = null!;
        public TotalTargetCost TotalTargetCost { get; private set; } = null!;
        public DateOnly DesiredPurchaseDate { get; private set; }
        public PriorityOrder PriorityOrder { get; private set; } = null!;
        public bool IsAchieved { get; private set; }
        public DateTimeOffset CreatedAt { get; private set; }

        public User User { get; private set; } = null!;
        public FinancialAccount HoldingAccount { get; private set; } = null!;

        private SavingsGoal() { }

        public SavingsGoal(
            Guid userId,
            Guid holdingAccountId,
            GoalItemName itemName,
            TotalTargetCost totalTargetCost,
            DateOnly desiredPurchaseDate,
            PriorityOrder? priorityOrder = null)
        {
            if (userId == Guid.Empty)
                throw new ArgumentException("UserId cannot be empty.", nameof(userId));
            if (holdingAccountId == Guid.Empty)
                throw new ArgumentException("HoldingAccountId cannot be empty.", nameof(holdingAccountId));
            if (desiredPurchaseDate == default)
                throw new ArgumentException("DesiredPurchaseDate cannot be default.", nameof(desiredPurchaseDate));

            UserId = userId;
            HoldingAccountId = holdingAccountId;
            ItemName = itemName ?? throw new ArgumentNullException(nameof(itemName));
            TotalTargetCost = totalTargetCost ?? throw new ArgumentNullException(nameof(totalTargetCost));
            DesiredPurchaseDate = desiredPurchaseDate;
            PriorityOrder = priorityOrder ?? new PriorityOrder(1);
            IsAchieved = false;
            CreatedAt = DateTimeOffset.UtcNow;
        }

        public void MarkAsAchieved() => IsAchieved = true;

        public void UpdateGoalDetails(GoalItemName itemName, TotalTargetCost targetCost, DateOnly desiredDate, PriorityOrder priority)
        {
            ItemName = itemName ?? throw new ArgumentNullException(nameof(itemName));
            TotalTargetCost = targetCost ?? throw new ArgumentNullException(nameof(targetCost));
            DesiredPurchaseDate = desiredDate;
            PriorityOrder = priority ?? throw new ArgumentNullException(nameof(priority));
        }
    }
}