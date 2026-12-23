using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Application.Contracts.Repositories.Identity;
using Domain.Entities.Identity;
using Domain.ValueObjects.Identity.UserDevice;
using Infrastructure.Persistence.Repositories.Common;
using Microsoft.EntityFrameworkCore;

namespace Infrastructure.Persistence.Repositories.Identity
{
    public class UserDeviceRepository : Repository<UserDevice>, IUserDeviceRepository
    {
        public UserDeviceRepository(ZentraDbContext context) : base(context)
        {
        }

        public async Task<UserDevice?> GetByIdentifierAsync(Guid userId, string deviceIdentifier)
        {
            var identifierVo = new DeviceIdentifier(deviceIdentifier);
            return await _dbSet.FirstOrDefaultAsync(d =>
                d.UserId == userId && d.DeviceIdentifier == identifierVo);
        }

        public async Task<IReadOnlyList<UserDevice>> GetAuthorizedByDeviceIdentifierAsync(string deviceIdentifier)
        {
            var identifierVo = new DeviceIdentifier(deviceIdentifier);
            return await _dbSet
                .Where(d => d.DeviceIdentifier == identifierVo && d.IsAuthorized)
                .ToListAsync();
        }

        public async Task<IReadOnlyList<UserDevice>> GetByUserIdAsync(Guid userId)
        {
            return await _dbSet
                .AsNoTracking()
                .Where(d => d.UserId == userId)
                .OrderByDescending(d => d.LastActiveAt)
                .ToListAsync();
        }
    }
}