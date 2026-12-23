using System;
using System.Collections.Generic;

namespace Application.DTOs.Productivity.Responses
{
    public record WeeklyPlannerBoardResponse(
        DateOnly WeekMondayDate,
        decimal TotalMoneyCommittedInWeek,
        IReadOnlyList<DayColumnPlannerResponse> Days,
        IReadOnlyList<ActivityItemResponse> BacklogActivities
    );
}