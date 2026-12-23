using System;

namespace Application.DTOs.Simulations.Requests
{
    public record SimulatePurchaseScenarioRequest(
        Guid MonthlyPeriodId,
        string ItemName,
        decimal TargetAmount,
        int DesiredMonths,
        decimal CreditInterestRateMonthly = 0m
    );
}