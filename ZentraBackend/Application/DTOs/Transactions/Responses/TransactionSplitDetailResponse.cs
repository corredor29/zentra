using System;

namespace Application.DTOs.Transactions.Responses
{
    public record TransactionSplitDetailResponse(
        Guid CategoryId,
        string CategoryName,
        string ColorHex,
        decimal AllocatedAmount
    );
}