using System;

namespace Application.DTOs.Catalogs.Requests
{
    public record CreateFinancialAccountRequest(
        Guid AccountTypeId,
        Guid InstitutionId,
        string Name,
        decimal InitialBalance
    );
}