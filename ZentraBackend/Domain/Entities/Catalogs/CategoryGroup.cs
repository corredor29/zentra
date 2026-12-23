using System;
using Domain.Common;
using Domain.ValueObjects.Catalogs.CategoryGroup;

namespace Domain.Entities.Catalogs
{
    public class CategoryGroup : BaseEntity
    {
        public CategoryGroupName Name { get; private set; } = null!;
        public SuggestedIncomePercentage SuggestedIncomePercentage { get; private set; } = null!;
        public bool IsCuttableInSimulator { get; private set; }

        private CategoryGroup() { }

        public CategoryGroup(
            CategoryGroupName name,
            SuggestedIncomePercentage suggestedIncomePercentage,
            bool isCuttableInSimulator)
        {
            Name = name ?? throw new ArgumentNullException(nameof(name));
            SuggestedIncomePercentage = suggestedIncomePercentage ?? throw new ArgumentNullException(nameof(suggestedIncomePercentage));
            IsCuttableInSimulator = isCuttableInSimulator;
        }
    }
}