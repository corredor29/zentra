using System;
using Domain.Common;
using Domain.ValueObjects.Productivity.ActivitySubtask;

namespace Domain.Entities.Productivity
{
    public class ActivitySubtask : BaseEntity
    {
        public Guid ActivityId { get; private set; }
        public StepOrder StepOrder { get; private set; } = null!;
        public SubtaskDescription Description { get; private set; } = null!;
        public bool IsDone { get; private set; }

        public Activity Activity { get; private set; } = null!;

        private ActivitySubtask() { }

        public ActivitySubtask(Guid activityId, StepOrder stepOrder, SubtaskDescription description)
        {
            if (activityId == Guid.Empty)
                throw new ArgumentException("ActivityId cannot be empty.", nameof(activityId));

            ActivityId = activityId;
            StepOrder = stepOrder ?? throw new ArgumentNullException(nameof(stepOrder));
            Description = description ?? throw new ArgumentNullException(nameof(description));
            IsDone = false;
        }

        public void ToggleDone() => IsDone = !IsDone;

        public void ChangeOrder(StepOrder newOrder)
        {
            StepOrder = newOrder ?? throw new ArgumentNullException(nameof(newOrder));
        }
    }
}