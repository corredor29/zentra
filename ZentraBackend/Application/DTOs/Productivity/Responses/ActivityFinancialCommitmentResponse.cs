using System;

namespace Application.DTOs.Productivity.Responses
{
    public record ActivityFinancialCommitmentResponse(
        Guid ActivityId,
        Guid BudgetCategoryId,
        decimal ReservedAmount,
        Guid? LinkedDebtInstallmentId,
        Guid? ExecutedTransactionId
    );
}
