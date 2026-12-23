using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Application.Contracts.Repositories.Transactions;
using Domain.Entities.Transactions;
using Domain.ValueObjects.Transactions.MobileNotificationLog;
using Infrastructure.Persistence.Repositories.Common;
using Microsoft.EntityFrameworkCore;

namespace Infrastructure.Persistence.Repositories.Transactions
{
    public class MobileNotificationLogRepository : Repository<MobileNotificationLog>, IMobileNotificationLogRepository
    {
        public MobileNotificationLogRepository(ZentraDbContext context) : base(context)
        {
        }

        public async Task<IReadOnlyList<MobileNotificationLog>> GetUnreconciledByUserIdAsync(Guid userId)
        {
            return await _dbSet
                .AsNoTracking()
                .Include(l => l.UserDevice)
                .Include(l => l.MatchedRule)
                    .ThenInclude(r => r!.Institution)
                .Where(l => l.UserDevice.UserId == userId && !l.IsReconciled)
                .OrderByDescending(l => l.CapturedAt)
                .ToListAsync();
        }

        public async Task<MobileNotificationLog?> GetByClientEventIdAsync(Guid userDeviceId, string clientEventId)
        {
            return await _dbSet
                .AsNoTracking()
                .FirstOrDefaultAsync(l => l.UserDeviceId == userDeviceId && l.ClientEventId == clientEventId);
        }

        public async Task<MobileNotificationLog?> FindRecentDuplicateAsync(Guid userDeviceId, string rawNotificationText, DateTimeOffset since)
        {
            var rawTextVo = new RawNotificationText(rawNotificationText);
            return await _dbSet
                .AsNoTracking()
                .Where(l => l.UserDeviceId == userDeviceId && l.RawNotificationText == rawTextVo && l.CapturedAt >= since)
                .OrderByDescending(l => l.CapturedAt)
                .FirstOrDefaultAsync();
        }
    }
}