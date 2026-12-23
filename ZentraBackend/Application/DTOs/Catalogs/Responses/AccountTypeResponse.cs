using System;

namespace Application.DTOs.Catalogs.Responses
{
    public record AccountTypeResponse(
        Guid Id,
        string Code,
        string Name,
        bool AllowsNegativeBalance
    );
}