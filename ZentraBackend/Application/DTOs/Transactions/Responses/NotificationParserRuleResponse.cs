using System;

namespace Application.DTOs.Transactions.Responses
{
    public record NotificationParserRuleResponse(
        Guid Id,
        Guid InstitutionId,
        string RuleName,
        string RegexAmountPattern,
        string RegexMerchantPattern,
        bool IsActive
    );
}
