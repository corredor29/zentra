using System;

namespace Domain.Entities.Productivity
{
    public class ActivityTagAssignment
    {
        public Guid ActivityId { get; private set; }
        public Guid TagId { get; private set; }

        public Activity Activity { get; private set; } = null!;
        public ActivityTag Tag { get; private set; } = null!;

        private ActivityTagAssignment() { }

        public ActivityTagAssignment(Guid activityId, Guid tagId)
        {
            if (activityId == Guid.Empty)
                throw new ArgumentException("ActivityId cannot be empty.", nameof(activityId));
            if (tagId == Guid.Empty)
                throw new ArgumentException("TagId cannot be empty.", nameof(tagId));

            ActivityId = activityId;
            TagId = tagId;
        }
    }
}