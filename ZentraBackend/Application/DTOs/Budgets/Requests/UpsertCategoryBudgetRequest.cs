using System;

namespace Application.DTOs.Budgets.Requests
{
    public record UpsertCategoryBudgetRequest(
        Guid MonthlyPeriodId,
        Guid CategoryId,
        decimal InitialAssignedLimit,
        int AlertThresholdPercent = 80
    );
}