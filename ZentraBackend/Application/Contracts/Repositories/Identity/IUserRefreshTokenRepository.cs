using System;
using System.Threading.Tasks;
using Application.Contracts.Repositories.Common;
using Domain.Entities.Identity;

namespace Application.Contracts.Repositories.Identity
{
    public interface IUserRefreshTokenRepository : IRepository<UserRefreshToken>
    {
        Task<UserRefreshToken?> GetByTokenHashAsync(string tokenHash);
        Task RevokeAllUserTokensAsync(Guid userId);
        Task RevokeDeviceTokensAsync(Guid userDeviceId);
    }
}