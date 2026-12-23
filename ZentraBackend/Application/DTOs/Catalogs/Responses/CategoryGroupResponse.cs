using System;

namespace Application.DTOs.Catalogs.Responses
{
    public record CategoryGroupResponse(
        Guid Id,
        string Name,
        decimal SuggestedIncomePercentage,
        bool IsCuttableInSimulator
    );
}