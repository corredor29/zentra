using System;

namespace Application.DTOs.Productivity.Responses
{
    public record WeeklyActivitySyncedEvent(
        Guid ActivityId,
        DateOnly? WeekMondayDate,
        DateOnly? PreviousWeekMondayDate
    );
}
