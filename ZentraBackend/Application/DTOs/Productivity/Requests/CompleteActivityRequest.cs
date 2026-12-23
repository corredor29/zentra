using System;

namespace Application.DTOs.Productivity.Requests
{
    public record CompleteActivityRequest(
        Guid ActivityId,
        Guid? FinancialAccountIdForPayment = null,
        decimal? ActualPaidAmount = null
    );
}