using System;

namespace Application.DTOs.Budgets.Responses
{
    public record CategoryBudgetStatusResponse(
        Guid CategoryBudgetId,
        Guid CategoryId,
        string CategoryName,
        string ColorHex,
        string IconName,
        decimal InitialAssignedLimit,
        decimal NetReallocatedAmount,
        decimal EffectiveLimit,
        decimal SpentAmount,
        decimal CommittedInPlannerAmount,
        decimal AvailableAmount,
        decimal ConsumedPercentage,
        string SemaphoreStatus
    );
}