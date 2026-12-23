using System;
using Domain.ValueObjects.Productivity.ActivitySchedule;

namespace Domain.Entities.Productivity
{
    public class ActivitySchedule
    {
        public Guid ActivityId { get; private set; }
        public DateOnly WeekMondayDate { get; private set; }
        public ScheduledDayOfWeek DayOfWeek { get; private set; } = null!;
        public ListSortOrder ListSortOrder { get; private set; } = null!;
        public TimeOnly? SpecificStartTime { get; private set; }

        public Activity Activity { get; private set; } = null!;

        private ActivitySchedule() { }

        public ActivitySchedule(
            Guid activityId,
            DateOnly weekMondayDate,
            ScheduledDayOfWeek dayOfWeek,
            ListSortOrder? listSortOrder = null,
            TimeOnly? specificStartTime = null)
        {
            if (activityId == Guid.Empty)
                throw new ArgumentException("ActivityId cannot be empty.", nameof(activityId));
            if (weekMondayDate == default)
                throw new ArgumentException("WeekMondayDate cannot be default.", nameof(weekMondayDate));

            ActivityId = activityId;
            WeekMondayDate = weekMondayDate;
            DayOfWeek = dayOfWeek ?? throw new ArgumentNullException(nameof(dayOfWeek));
            ListSortOrder = listSortOrder ?? new ListSortOrder(1);
            SpecificStartTime = specificStartTime;
        }

        public void Reschedule(
            DateOnly newMondayDate,
            ScheduledDayOfWeek newDayOfWeek,
            ListSortOrder newSortOrder,
            TimeOnly? newStartTime = null)
        {
            WeekMondayDate = newMondayDate;
            DayOfWeek = newDayOfWeek ?? throw new ArgumentNullException(nameof(newDayOfWeek));
            ListSortOrder = newSortOrder ?? throw new ArgumentNullException(nameof(newSortOrder));
            SpecificStartTime = newStartTime;
        }
    }
}