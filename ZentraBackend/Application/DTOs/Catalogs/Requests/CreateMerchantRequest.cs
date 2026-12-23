using System;

namespace Application.DTOs.Catalogs.Requests
{
    public record CreateMerchantRequest(
        string Name,
        Guid? DefaultCategoryId
    );
}