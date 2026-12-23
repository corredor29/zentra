using System;

namespace Application.DTOs.Transactions.Responses
{
    public record TransactionGoalDepositResponse(
        Guid TransactionId,
        Guid SavingsGoalId
    );
}
