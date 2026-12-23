using System;
using Domain.Common;
using Domain.Entities.Identity;
using Domain.ValueObjects.Productivity.ActivityTag;

namespace Domain.Entities.Productivity
{
    public class ActivityTag : BaseEntity
    {
        public Guid UserId { get; private set; }
        public TagName Name { get; private set; } = null!;
        public TagColorHex ColorHex { get; private set; } = null!;

        public User User { get; private set; } = null!;

        private ActivityTag() { }

        public ActivityTag(Guid userId, TagName name, TagColorHex? colorHex = null)
        {
            if (userId == Guid.Empty)
                throw new ArgumentException("UserId cannot be empty.", nameof(userId));

            UserId = userId;
            Name = name ?? throw new ArgumentNullException(nameof(name));
            ColorHex = colorHex ?? new TagColorHex("#6366F1");
        }

        public void UpdateTag(TagName name, TagColorHex colorHex)
        {
            Name = name ?? throw new ArgumentNullException(nameof(name));
            ColorHex = colorHex ?? throw new ArgumentNullException(nameof(colorHex));
        }
    }
}