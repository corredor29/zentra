using System;
using System.Threading.Tasks;
using Application.Contracts.Repositories.Common;
using Application.Contracts.Services.Identity;
using Application.DTOs.Auth.Requests;
using Application.DTOs.Auth.Responses;
using Domain.Entities.Identity;
using Domain.ValueObjects.Identity.UserRefreshToken;

namespace Application.Services.Identity
{
    public class UserRefreshTokenService : IUserRefreshTokenService
    {
        private readonly IUnitOfWork _unitOfWork;
        private readonly IJwtTokenGenerator _jwtTokenGenerator;

        public UserRefreshTokenService(IUnitOfWork unitOfWork, IJwtTokenGenerator jwtTokenGenerator)
        {
            _unitOfWork = unitOfWork;
            _jwtTokenGenerator = jwtTokenGenerator;
        }

        public async Task<AuthTokensResponse> RefreshTokenAsync(RefreshTokenRequest request)
        {
            var incomingHash = _jwtTokenGenerator.ComputeSha256Hash(request.RefreshToken);
            var storedToken = await _unitOfWork.UserRefreshTokens.GetByTokenHashAsync(incomingHash);

            if (storedToken is null || !storedToken.IsActive())
                throw new UnauthorizedAccessException("El Refresh Token es inválido, ha expirado o fue revocado.");

            var user = await _unitOfWork.Users.GetByIdAsync(storedToken.UserId);
            if (user is null || !user.IsActive)
                throw new UnauthorizedAccessException("El usuario asociado no está activo.");

            var (newAccessToken, newJwtId, expiresAt) = _jwtTokenGenerator.GenerateAccessToken(user, storedToken.UserDeviceId);
            var newRawRefreshToken = _jwtTokenGenerator.GenerateRefreshToken();
            var newRefreshTokenHash = new TokenHash(_jwtTokenGenerator.ComputeSha256Hash(newRawRefreshToken));

            storedToken.Revoke(newRefreshTokenHash);
            _unitOfWork.UserRefreshTokens.Update(storedToken);

            var replacementToken = new UserRefreshToken(
                user.Id,
                storedToken.UserDeviceId,
                newRefreshTokenHash,
                new JwtId(newJwtId),
                new ExpiresAt(DateTimeOffset.UtcNow.AddDays(60))
            );

            await _unitOfWork.UserRefreshTokens.AddAsync(replacementToken);
            await _unitOfWork.SaveChangesAsync();

            return new AuthTokensResponse(
                user.Id,
                user.Email.Value,
                user.FullName.Value,
                newAccessToken,
                newRawRefreshToken,
                expiresAt,
                storedToken.UserDeviceId,
                null
            );
        }

        public async Task RevokeAllUserTokensAsync(Guid userId)
        {
            await _unitOfWork.UserRefreshTokens.RevokeAllUserTokensAsync(userId);
            await _unitOfWork.SaveChangesAsync();
        }
    }
}