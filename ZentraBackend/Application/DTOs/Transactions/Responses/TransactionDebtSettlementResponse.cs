using System;

namespace Application.DTOs.Transactions.Responses
{
    public record TransactionDebtSettlementResponse(
        Guid TransactionId,
        Guid DebtInstallmentId,
        decimal AmountApplied
    );
}
