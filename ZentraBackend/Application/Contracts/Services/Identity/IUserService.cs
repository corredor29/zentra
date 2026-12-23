using System;
using System.Threading.Tasks;
using Application.DTOs.Auth.Requests;
using Application.DTOs.Auth.Responses;

namespace Application.Contracts.Services.Identity
{
    public interface IUserService
    {
        Task<AuthTokensResponse> RegisterAsync(RegisterUserRequest request);
        Task<AuthTokensResponse> LoginAsync(LoginRequest request);
        Task DeactivateUserAsync(Guid userId);
    }
}