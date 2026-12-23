using System;
using System.Collections.Generic;

namespace Application.DTOs.Simulations.Responses
{
    public record PurchaseSimulationResultResponse(
        string ItemName,
        decimal TargetAmount,
        int SimulatedMonths,
        decimal RequiredMonthlySaving,
        decimal CurrentFreeCashFlow,
        bool IsViableWithoutCuts,
        DateOnly EstimatedCashPurchaseDate,
        IReadOnlyList<SuggestedCategoryCutResponse> SuggestedCutsIfShort,
        decimal EstimatedMonthlyInstallment,
        decimal TotalInterestPaidIfFinanced,
        decimal NewDailySafeToSpendIfFinanced,
        bool ExceedsHealthyDebtRatio
    );
}