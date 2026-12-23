using System;

namespace Application.DTOs.DebtsAndGoals.Requests
{
    public record CreditCardProfileRequest(
        Guid FinancialAccountId,
        decimal CreditLimit,
        int BillingCutoffDay,
        int PaymentDueDay
    );
}