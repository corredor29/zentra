using System;
using Domain.Common;
using Domain.Entities.Identity;
using Domain.ValueObjects.Catalogs.Merchant;

namespace Domain.Entities.Catalogs
{
    public class Merchant : BaseEntity
    {
        public Guid UserId { get; private set; }
        public MerchantName Name { get; private set; } = null!;
        public Guid? DefaultCategoryId { get; private set; }

        public User User { get; private set; } = null!;

        private Merchant() { }

        public Merchant(Guid userId, MerchantName name, Guid? defaultCategoryId = null)
        {
            if (userId == Guid.Empty)
                throw new ArgumentException("UserId cannot be empty.", nameof(userId));

            UserId = userId;
            Name = name ?? throw new ArgumentNullException(nameof(name));
            DefaultCategoryId = defaultCategoryId;
        }

        public void AssignDefaultCategory(Guid categoryId)
        {
            if (categoryId == Guid.Empty)
                throw new ArgumentException("CategoryId cannot be empty.", nameof(categoryId));

            DefaultCategoryId = categoryId;
        }
    }
}