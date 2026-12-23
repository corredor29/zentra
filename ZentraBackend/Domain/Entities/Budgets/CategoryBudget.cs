using System;
using Domain.Common;
using Domain.ValueObjects.Budgets.CategoryBudget;

namespace Domain.Entities.Budgets
{
    public class CategoryBudget : BaseEntity
    {
        public Guid MonthlyPeriodId { get; private set; }
        public Guid CategoryId { get; private set; }
        public InitialAssignedLimit InitialAssignedLimit { get; private set; } = null!;
        public AlertThresholdPercent AlertThresholdPercent { get; private set; } = null!;

        public MonthlyPeriod MonthlyPeriod { get; private set; } = null!;
        public Category Category { get; private set; } = null!;

        private CategoryBudget() { }

        public CategoryBudget(
            Guid monthlyPeriodId,
            Guid categoryId,
            InitialAssignedLimit initialAssignedLimit,
            AlertThresholdPercent? alertThresholdPercent = null)
        {
            if (monthlyPeriodId == Guid.Empty)
                throw new ArgumentException("MonthlyPeriodId cannot be empty.", nameof(monthlyPeriodId));
            if (categoryId == Guid.Empty)
                throw new ArgumentException("CategoryId cannot be empty.", nameof(categoryId));

            MonthlyPeriodId = monthlyPeriodId;
            CategoryId = categoryId;
            InitialAssignedLimit = initialAssignedLimit ?? throw new ArgumentNullException(nameof(initialAssignedLimit));
            AlertThresholdPercent = alertThresholdPercent ?? new AlertThresholdPercent(80);
        }

        public void UpdateLimit(InitialAssignedLimit newLimit)
        {
            InitialAssignedLimit = newLimit ?? throw new ArgumentNullException(nameof(newLimit));
        }

        public void UpdateAlertThreshold(AlertThresholdPercent newThreshold)
        {
            AlertThresholdPercent = newThreshold ?? throw new ArgumentNullException(nameof(newThreshold));
        }
    }
}