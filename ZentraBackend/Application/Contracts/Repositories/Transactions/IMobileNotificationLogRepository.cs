using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using Application.Contracts.Repositories.Common;
using Domain.Entities.Transactions;

namespace Application.Contracts.Repositories.Transactions
{
    public interface IMobileNotificationLogRepository : IRepository<MobileNotificationLog>
    {
        Task<IReadOnlyList<MobileNotificationLog>> GetUnreconciledByUserIdAsync(Guid userId);
        Task<MobileNotificationLog?> GetByClientEventIdAsync(Guid userDeviceId, string clientEventId);
        Task<MobileNotificationLog?> FindRecentDuplicateAsync(Guid userDeviceId, string rawNotificationText, DateTimeOffset since);
    }
}