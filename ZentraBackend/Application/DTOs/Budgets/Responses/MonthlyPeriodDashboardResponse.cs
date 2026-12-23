using System;
using System.Collections.Generic;

namespace Application.DTOs.Budgets.Responses
{
    public record MonthlyPeriodDashboardResponse(
        Guid PeriodId,
        int Year,
        int Month,
        decimal TotalExpectedIncome,
        decimal TotalAssignedToBudgets,
        decimal TotalDebtInstallmentsThisMonth,
        decimal TotalSavingsGoalsThisMonth,
        decimal UnassignedFreeCashFlow,
        DailySafeToSpendResponse DailyStatus,
        IReadOnlyList<CategoryBudgetStatusResponse> CategoryBudgets
    );
}