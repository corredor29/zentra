using System;

namespace Application.DTOs.Budgets.Requests
{
    public record CreateCategoryRequest(
        Guid CategoryGroupId,
        string Name,
        string ColorHex = "#3B82F6",
        string IconName = "tag"
    );
}