using System;

namespace Application.DTOs.DebtsAndGoals.Responses
{
    public record SavingsGoalMilestoneResponse(
        Guid Id,
        string MilestoneName,
        decimal TargetAmount,
        bool IsReached,
        DateTimeOffset? ReachedAt
    );
}