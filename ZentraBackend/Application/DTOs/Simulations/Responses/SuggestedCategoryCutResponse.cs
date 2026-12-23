using System;

namespace Application.DTOs.Simulations.Responses
{
    public record SuggestedCategoryCutResponse(
        Guid CategoryBudgetId,
        string CategoryName,
        decimal CurrentLimit,
        decimal SuggestedCutAmount,
        decimal NewProposedLimit
    );
}