using System;
using Domain.Common;
using Domain.ValueObjects.Productivity.ActivityTimeLog;

namespace Domain.Entities.Productivity
{
    public class ActivityTimeLog : BaseEntity
    {
        public Guid ActivityId { get; private set; }
        public DateTimeOffset StartedAt { get; private set; }
        public DateTimeOffset EndedAt { get; private set; }
        public ActualMinutes ActualMinutes { get; private set; } = null!;

        public Activity Activity { get; private set; } = null!;

        private ActivityTimeLog() { }

        public ActivityTimeLog(
            Guid activityId,
            DateTimeOffset startedAt,
            DateTimeOffset endedAt,
            ActualMinutes actualMinutes)
        {
            if (activityId == Guid.Empty)
                throw new ArgumentException("ActivityId cannot be empty.", nameof(activityId));
            if (endedAt <= startedAt)
                throw new ArgumentException("EndedAt must be later than StartedAt.");

            ActivityId = activityId;
            StartedAt = startedAt;
            EndedAt = endedAt;
            ActualMinutes = actualMinutes ?? throw new ArgumentNullException(nameof(actualMinutes));
        }
    }
}