using System;
using System.Linq;
using System.Threading.Tasks;
using Application.Contracts.Repositories.Identity;
using Domain.Entities.Identity;
using Domain.ValueObjects.Identity.UserRefreshToken;
using Infrastructure.Persistence.Repositories.Common;
using Microsoft.EntityFrameworkCore;

namespace Infrastructure.Persistence.Repositories.Identity
{
    public class UserRefreshTokenRepository : Repository<UserRefreshToken>, IUserRefreshTokenRepository
    {
        public UserRefreshTokenRepository(ZentraDbContext context) : base(context)
        {
        }

        public async Task<UserRefreshToken?> GetByTokenHashAsync(string tokenHash)
        {
            var hashVo = new TokenHash(tokenHash);
            return await _dbSet.FirstOrDefaultAsync(t => t.TokenHash == hashVo);
        }

        public async Task RevokeAllUserTokensAsync(Guid userId)
        {
            var activeTokens = await _dbSet
                .Where(t => t.UserId == userId && !t.IsRevoked)
                .ToListAsync();

            foreach (var token in activeTokens)
            {
                token.Revoke();
            }
        }

        public async Task RevokeDeviceTokensAsync(Guid userDeviceId)
        {
            var activeTokens = await _dbSet
                .Where(t => t.UserDeviceId == userDeviceId && !t.IsRevoked)
                .ToListAsync();

            foreach (var token in activeTokens)
            {
                token.Revoke();
            }
        }
    }
}