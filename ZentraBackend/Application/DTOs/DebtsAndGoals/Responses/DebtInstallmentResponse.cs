using System;

namespace Application.DTOs.DebtsAndGoals.Responses
{
    public record DebtInstallmentResponse(
        Guid Id,
        int InstallmentNumber,
        DateOnly DueDate,
        decimal PrincipalPortion,
        decimal InterestPortion,
        decimal TotalInstallmentAmount,
        bool IsPaid
    );
}