using System;

namespace Application.DTOs.Productivity.Requests
{
    public record ScheduleActivityInWeekRequest(
        Guid ActivityId,
        DateOnly WeekMondayDate,
        int DayOfWeek,
        int ListSortOrder,
        TimeOnly? SpecificStartTime = null
    );
}