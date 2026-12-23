using System;

namespace Application.DTOs.DebtsAndGoals.Requests
{
    public record AddSavingsGoalMilestoneRequest(
        Guid SavingsGoalId,
        string MilestoneName,
        decimal TargetAmount
    );
}