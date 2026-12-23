using System;

namespace Application.DTOs.DebtsAndGoals.Responses
{
    public record DebtTypeResponse(
        Guid Id,
        string Code,
        string Name,
        bool RequiresAmortizationSchedule
    );
}
