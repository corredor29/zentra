using System;

namespace Application.DTOs.Catalogs.Responses
{
    public record FinancialInstitutionResponse(
        Guid Id,
        string Name,
        string? AndroidPackageName
    );
}