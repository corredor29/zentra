using System;

namespace Application.DTOs.Budgets.Responses
{
    public record DailySafeToSpendResponse(
        Guid MonthlyPeriodId,
        DateOnly Date,
        decimal SafeToSpendToday,
        decimal SpentToday,
        decimal RemainingToday,
        int RemainingDaysInMonth,
        decimal TotalVariableBudgetRemaining,
        decimal TotalCommittedInWeek,
        decimal PendingUnreconciledAmount = 0m
    );
}