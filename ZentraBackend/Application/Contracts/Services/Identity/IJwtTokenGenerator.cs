using System;
using Domain.Entities.Identity;

namespace Application.Contracts.Services.Identity
{
    public interface IJwtTokenGenerator
    {
        (string AccessToken, string JwtId, DateTimeOffset ExpiresAt) GenerateAccessToken(User user, Guid userDeviceId);
        string GenerateRefreshToken();
        string ComputeSha256Hash(string rawToken);
    }
}