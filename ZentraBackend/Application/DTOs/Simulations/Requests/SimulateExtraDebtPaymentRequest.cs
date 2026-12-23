using System;

namespace Application.DTOs.Simulations.Requests
{
    public record SimulateExtraDebtPaymentRequest(
        Guid MonthlyPeriodId,
        decimal ExtraAvailableAmount
    );
}