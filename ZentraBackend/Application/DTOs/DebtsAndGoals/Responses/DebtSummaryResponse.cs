using System;
using System.Collections.Generic;

namespace Application.DTOs.DebtsAndGoals.Responses
{
    public record DebtSummaryResponse(
        Guid Id,
        string CreditorName,
        string DebtTypeCode,
        decimal PrincipalAmount,
        decimal RemainingBalance,
        decimal InterestRateMonthly,
        int TotalInstallments,
        int PaidInstallmentsCount,
        bool IsSettled,
        IReadOnlyList<DebtInstallmentResponse> Installments
    );
}