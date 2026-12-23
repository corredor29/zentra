using System;

namespace Application.DTOs.Budgets.Requests
{
    public record ReallocateBudgetRequest(
        Guid FromCategoryBudgetId,
        Guid ToCategoryBudgetId,
        decimal MovedAmount,
        string Reason
    );
}