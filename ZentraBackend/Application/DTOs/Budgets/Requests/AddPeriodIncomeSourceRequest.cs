using System;

namespace Application.DTOs.Budgets.Requests
{
    public record AddPeriodIncomeSourceRequest(
        Guid MonthlyPeriodId,
        Guid TargetAccountId,
        string SourceName,
        decimal ExpectedAmount,
        int ExpectedDay
    );
}