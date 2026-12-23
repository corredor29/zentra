using System;

namespace Application.DTOs.Simulations.Requests
{
    public record CalculateCategoryCutsRequest(
        Guid MonthlyPeriodId,
        decimal MonthlyShortfall
    );
}
