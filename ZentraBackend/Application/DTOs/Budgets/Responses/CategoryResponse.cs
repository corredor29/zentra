using System;

namespace Application.DTOs.Budgets.Responses
{
    public record CategoryResponse(
        Guid Id,
        Guid CategoryGroupId,
        string Name,
        string ColorHex,
        string IconName,
        bool IsActive
    );
}
