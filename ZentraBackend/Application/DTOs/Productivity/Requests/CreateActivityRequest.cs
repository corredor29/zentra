using System;
using System.Collections.Generic;

namespace Application.DTOs.Productivity.Requests
{
    public record CreateActivityRequest(
        string Title,
        string DetailedNotes = "",
        int EstimatedDurationMinutes = 30,
        int CognitiveLoadLevel = 2,
        DateOnly? WeekMondayDate = null,
        int? DayOfWeek = null,
        TimeOnly? SpecificStartTime = null,
        decimal? ReservedAmount = null,
        Guid? BudgetCategoryId = null,
        Guid? LinkedDebtInstallmentId = null,
        IReadOnlyList<Guid>? TagIds = null,
        IReadOnlyList<string>? Subtasks = null
    );
}