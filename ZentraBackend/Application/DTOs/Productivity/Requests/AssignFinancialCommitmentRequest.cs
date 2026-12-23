using System;

namespace Application.DTOs.Productivity.Requests
{
    public record AssignFinancialCommitmentRequest(
        Guid BudgetCategoryId,
        decimal ReservedAmount,
        Guid? LinkedDebtInstallmentId = null
    );
}
