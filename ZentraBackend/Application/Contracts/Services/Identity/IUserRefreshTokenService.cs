using System;
using System.Threading.Tasks;
using Application.DTOs.Auth.Requests;
using Application.DTOs.Auth.Responses;

namespace Application.Contracts.Services.Identity
{
    public interface IUserRefreshTokenService
    {
        Task<AuthTokensResponse> RefreshTokenAsync(RefreshTokenRequest request);
        Task RevokeAllUserTokensAsync(Guid userId);
    }
}