using System;
using System.Collections.Generic;

namespace Application.DTOs.Productivity.Responses
{
    public record ActivityItemResponse(
        Guid Id,
        string Title,
        string DetailedNotes,
        int EstimatedDurationMinutes,
        int CognitiveLoadLevel,
        bool IsCompleted,
        DateOnly? WeekMondayDate,
        int? DayOfWeek,
        int? ListSortOrder,
        TimeOnly? SpecificStartTime,
        decimal? ReservedAmount,
        Guid? BudgetCategoryId,
        string? BudgetCategoryName,
        Guid? LinkedDebtInstallmentId,
        bool IsFinanciallyExecuted,
        IReadOnlyList<SubtaskResponse> Subtasks,
        IReadOnlyList<ActivityTagResponse> Tags
    );
}