using System;

namespace Application.DTOs.DebtsAndGoals.Requests
{
    public record CreateDebtRequest(
        Guid DebtTypeId,
        string CreditorName,
        decimal PrincipalAmount,
        decimal InterestRateMonthly,
        int TotalInstallments,
        DateOnly FirstInstallmentDueDate,
        CreditCardProfileRequest? CreditCardProfile = null
    );
}