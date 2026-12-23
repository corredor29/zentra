using System;
using Domain.Common;
using Domain.ValueObjects.Budgets.BudgetReallocation;

namespace Domain.Entities.Budgets
{
    public class BudgetReallocation : BaseEntity
    {
        public Guid FromCategoryBudgetId { get; private set; }
        public Guid ToCategoryBudgetId { get; private set; }
        public MovedAmount MovedAmount { get; private set; } = null!;
        public ReallocationReason Reason { get; private set; } = null!;
        public DateTimeOffset ReallocatedAt { get; private set; }

        public CategoryBudget FromCategoryBudget { get; private set; } = null!;
        public CategoryBudget ToCategoryBudget { get; private set; } = null!;

        private BudgetReallocation() { }

        public BudgetReallocation(
            Guid fromCategoryBudgetId,
            Guid toCategoryBudgetId,
            MovedAmount movedAmount,
            ReallocationReason reason)
        {
            if (fromCategoryBudgetId == Guid.Empty)
                throw new ArgumentException("FromCategoryBudgetId cannot be empty.", nameof(fromCategoryBudgetId));
            if (toCategoryBudgetId == Guid.Empty)
                throw new ArgumentException("ToCategoryBudgetId cannot be empty.", nameof(toCategoryBudgetId));
            if (fromCategoryBudgetId == toCategoryBudgetId)
                throw new ArgumentException("Cannot reallocate budget to the same category.");

            FromCategoryBudgetId = fromCategoryBudgetId;
            ToCategoryBudgetId = toCategoryBudgetId;
            MovedAmount = movedAmount ?? throw new ArgumentNullException(nameof(movedAmount));
            Reason = reason ?? throw new ArgumentNullException(nameof(reason));
            ReallocatedAt = DateTimeOffset.UtcNow;
        }
    }
}