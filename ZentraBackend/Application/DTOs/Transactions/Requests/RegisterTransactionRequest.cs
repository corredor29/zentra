using System;
using System.Collections.Generic;

namespace Application.DTOs.Transactions.Requests
{
    public record RegisterTransactionRequest(
        Guid MonthlyPeriodId,
        Guid FinancialAccountId,
        string Description,
        decimal TotalAmount,
        bool IsInflow,
        Guid? MerchantId,
        IReadOnlyList<CategorySplitItemRequest>? CategorySplits = null,
        Guid? DebtInstallmentId = null,
        Guid? SavingsGoalId = null,
        DateTimeOffset? OccurredAt = null
    );
}