using System;

namespace Application.DTOs.DebtsAndGoals.Requests
{
    public record CreateSavingsGoalRequest(
        Guid HoldingAccountId,
        string ItemName,
        decimal TotalTargetCost,
        DateOnly DesiredPurchaseDate,
        int PriorityOrder = 1
    );
}