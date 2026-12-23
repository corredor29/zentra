using System;
using Domain.Common;
using Domain.Entities.Catalogs;
using Domain.Entities.Identity;
using Domain.ValueObjects.Budgets.Category;

namespace Domain.Entities.Budgets
{
    public class Category : BaseEntity
    {
        public Guid UserId { get; private set; }
        public Guid CategoryGroupId { get; private set; }
        public CategoryName Name { get; private set; } = null!;
        public ColorHex ColorHex { get; private set; } = null!;
        public IconName IconName { get; private set; } = null!;
        public bool IsActive { get; private set; }

        public User User { get; private set; } = null!;
        public CategoryGroup CategoryGroup { get; private set; } = null!;

        private Category() { }

        public Category(
            Guid userId,
            Guid categoryGroupId,
            CategoryName name,
            ColorHex? colorHex = null,
            IconName? iconName = null)
        {
            if (userId == Guid.Empty)
                throw new ArgumentException("UserId cannot be empty.", nameof(userId));
            if (categoryGroupId == Guid.Empty)
                throw new ArgumentException("CategoryGroupId cannot be empty.", nameof(categoryGroupId));

            UserId = userId;
            CategoryGroupId = categoryGroupId;
            Name = name ?? throw new ArgumentNullException(nameof(name));
            ColorHex = colorHex ?? new ColorHex("#3B82F6");
            IconName = iconName ?? new IconName("tag");
            IsActive = true;
        }

        public void UpdateAppearance(CategoryName name, ColorHex colorHex, IconName iconName)
        {
            Name = name ?? throw new ArgumentNullException(nameof(name));
            ColorHex = colorHex ?? throw new ArgumentNullException(nameof(colorHex));
            IconName = iconName ?? throw new ArgumentNullException(nameof(iconName));
        }

        public void Deactivate() => IsActive = false;
        public void Activate() => IsActive = true;
    }
}