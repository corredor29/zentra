using System;

namespace Application.DTOs.Budgets.Responses
{
    public record PeriodIncomeSourceResponse(
        Guid Id,
        Guid MonthlyPeriodId,
        Guid TargetAccountId,
        string SourceName,
        decimal ExpectedAmount,
        int ExpectedDay,
        bool IsConfirmed
    );
}
