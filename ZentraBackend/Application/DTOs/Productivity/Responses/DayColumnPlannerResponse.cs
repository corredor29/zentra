using System;
using System.Collections.Generic;

namespace Application.DTOs.Productivity.Responses
{
    public record DayColumnPlannerResponse(
        int DayOfWeek,
        string DayName,
        DateOnly Date,
        int TotalPlannedMinutes,
        int MaxAllowedMinutes,
        bool IsOverloaded,
        decimal TotalCommittedMoneyThatDay,
        IReadOnlyList<ActivityItemResponse> Activities
    );
}