using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using Domain.Entities.Transactions;

namespace Application.Contracts.Services.Transactions
{
    public interface INotificationParserRuleService
    {
        Task<IReadOnlyList<NotificationParserRule>> GetActiveByInstitutionIdAsync(Guid institutionId);
        bool IsInflow(string rawText);
        Task<(decimal Amount, string MerchantName, Guid MatchedRuleId)?> TryParseNotificationAsync(Guid institutionId, string rawText);
    }
}