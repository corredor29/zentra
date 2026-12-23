using System;

namespace Application.DTOs.Catalogs.Responses
{
    public record MerchantResponse(
        Guid Id,
        string Name,
        Guid? DefaultCategoryId,
        string? DefaultCategoryName
    );
}