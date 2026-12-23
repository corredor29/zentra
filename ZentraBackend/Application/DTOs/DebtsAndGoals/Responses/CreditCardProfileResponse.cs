using System;

namespace Application.DTOs.DebtsAndGoals.Responses
{
    public record CreditCardProfileResponse(
        Guid DebtId,
        Guid FinancialAccountId,
        decimal CreditLimit,
        int BillingCutoffDay,
        int PaymentDueDay
    );
}
