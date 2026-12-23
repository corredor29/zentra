using System;
using System.Collections.Generic;

namespace Application.DTOs.DebtsAndGoals.Responses
{
    public record SavingsGoalResponse(
        Guid Id,
        string ItemName,
        string HoldingAccountName,
        decimal TotalTargetCost,
        decimal CurrentSavedAmount,
        decimal RemainingAmount,
        decimal ProgressPercentage,
        DateOnly DesiredPurchaseDate,
        int PriorityOrder,
        bool IsAchieved,
        IReadOnlyList<SavingsGoalMilestoneResponse> Milestones
    );
}