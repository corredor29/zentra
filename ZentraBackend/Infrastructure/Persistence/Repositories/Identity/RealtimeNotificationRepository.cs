using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Application.Contracts.Repositories.Identity;
using Domain.Entities.Identity;
using Infrastructure.Persistence.Repositories.Common;
using Microsoft.EntityFrameworkCore;

namespace Infrastructure.Persistence.Repositories.Identity
{
    public class RealtimeNotificationRepository : Repository<RealtimeNotification>, IRealtimeNotificationRepository
    {
        public RealtimeNotificationRepository(ZentraDbContext context) : base(context)
        {
        }

        public async Task<IReadOnlyList<RealtimeNotification>> GetUnreadByUserIdAsync(Guid userId)
        {
            return await _dbSet
                .AsNoTracking()
                .Where(n => n.UserId == userId && !n.IsRead)
                .OrderByDescending(n => n.CreatedAt)
                .ToListAsync();
        }

        public async Task<IReadOnlyList<RealtimeNotification>> GetRecentByUserIdAsync(Guid userId, int take = 50)
        {
            return await _dbSet
                .AsNoTracking()
                .Where(n => n.UserId == userId)
                .OrderByDescending(n => n.CreatedAt)
                .Take(take)
                .ToListAsync();
        }
    }
}