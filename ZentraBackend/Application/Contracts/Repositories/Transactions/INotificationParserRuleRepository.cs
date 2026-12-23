using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using Application.Contracts.Repositories.Common;
using Domain.Entities.Transactions;

namespace Application.Contracts.Repositories.Transactions
{
    public interface INotificationParserRuleRepository : IRepository<NotificationParserRule>
    {
        Task<IReadOnlyList<NotificationParserRule>> GetActiveByInstitutionIdAsync(Guid institutionId);
    }
}