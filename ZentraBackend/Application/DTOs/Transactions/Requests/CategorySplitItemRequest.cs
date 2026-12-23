using System;

namespace Application.DTOs.Transactions.Requests
{
    public record CategorySplitItemRequest(
        Guid CategoryId,
        decimal AllocatedAmount
    );
}