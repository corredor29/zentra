using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using Application.Contracts.Repositories.Common;
using Domain.Entities.Identity;

namespace Application.Contracts.Repositories.Identity
{
    public interface IRealtimeNotificationRepository : IRepository<RealtimeNotification>
    {
        Task<IReadOnlyList<RealtimeNotification>> GetUnreadByUserIdAsync(Guid userId);
        Task<IReadOnlyList<RealtimeNotification>> GetRecentByUserIdAsync(Guid userId, int take = 50);
    }
}