using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Application.Contracts.Repositories.Transactions;
using Domain.Entities.Transactions;
using Infrastructure.Persistence.Repositories.Common;
using Microsoft.EntityFrameworkCore;

namespace Infrastructure.Persistence.Repositories.Transactions
{
    public class NotificationParserRuleRepository : Repository<NotificationParserRule>, INotificationParserRuleRepository
    {
        public NotificationParserRuleRepository(ZentraDbContext context) : base(context)
        {
        }

        public async Task<IReadOnlyList<NotificationParserRule>> GetActiveByInstitutionIdAsync(Guid institutionId)
        {
            return await _dbSet
                .AsNoTracking()
                .Where(r => r.InstitutionId == institutionId && r.IsActive)
                .ToListAsync();
        }
    }
}