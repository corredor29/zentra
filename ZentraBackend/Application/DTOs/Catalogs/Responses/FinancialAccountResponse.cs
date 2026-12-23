using System;

namespace Application.DTOs.Catalogs.Responses
{
    public record FinancialAccountResponse(
        Guid Id,
        string Name,
        string AccountTypeName,
        string InstitutionName,
        decimal InitialBalance,
        decimal CurrentBalance,
        bool IsActive,
        string AccountTypeCode
    );
}