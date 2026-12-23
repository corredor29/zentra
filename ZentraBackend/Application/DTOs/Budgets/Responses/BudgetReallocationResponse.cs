using System;

namespace Application.DTOs.Budgets.Responses
{
    public record BudgetReallocationResponse(
        Guid Id,
        Guid FromCategoryBudgetId,
        Guid ToCategoryBudgetId,
        decimal MovedAmount,
        string Reason,
        DateTimeOffset ReallocatedAt
    );
}
