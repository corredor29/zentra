using System;
using System.Collections.Generic;

namespace Application.DTOs.Transactions.Responses
{
    public record TransactionResponse(
        Guid Id,
        string Description,
        decimal TotalAmount,
        bool IsInflow,
        string FinancialAccountName,
        string? MerchantName,
        DateTimeOffset OccurredAt,
        IReadOnlyList<TransactionSplitDetailResponse> CategorySplits
    );
}