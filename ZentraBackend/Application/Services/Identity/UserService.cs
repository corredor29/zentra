using System;
using System.Threading.Tasks;
using Application.Contracts.Repositories.Common;
using Application.Contracts.Services.Identity;
using Application.DTOs.Auth.Requests;
using Application.DTOs.Auth.Responses;
using Domain.Entities.Identity;
using Domain.ValueObjects.Identity.User;
using Domain.ValueObjects.Identity.UserRefreshToken;

namespace Application.Services.Identity
{
    public class UserService : IUserService
    {
        private const int MinPasswordLength = 8;

        private readonly IUnitOfWork _unitOfWork;
        private readonly IPasswordHasher _passwordHasher;
        private readonly IJwtTokenGenerator _jwtTokenGenerator;
        private readonly IUserDeviceService _userDeviceService;

        public UserService(
            IUnitOfWork unitOfWork,
            IPasswordHasher passwordHasher,
            IJwtTokenGenerator jwtTokenGenerator,
            IUserDeviceService userDeviceService)
        {
            _unitOfWork = unitOfWork;
            _passwordHasher = passwordHasher;
            _jwtTokenGenerator = jwtTokenGenerator;
            _userDeviceService = userDeviceService;
        }

        public Task<AuthTokensResponse> RegisterAsync(RegisterUserRequest request)
            => _unitOfWork.ExecuteInTransactionAsync(() => RegisterCoreAsync(request));

        private async Task<AuthTokensResponse> RegisterCoreAsync(RegisterUserRequest request)
        {
            var emailVo = new Email(request.Email);

            if (await _unitOfWork.Users.ExistsByEmailAsync(emailVo.Value))
                throw new InvalidOperationException("El correo electrónico ya está registrado en Zentra.");

            if (!TimeZoneInfo.TryFindSystemTimeZoneById(request.TimezoneId, out _))
                throw new ArgumentException($"La zona horaria '{request.TimezoneId}' no es válida.");

            if (request.Password.Length < MinPasswordLength)
                throw new ArgumentException($"La contraseña debe tener al menos {MinPasswordLength} caracteres.");

            var hashedPassword = _passwordHasher.HashPassword(request.Password);

            var user = new User(
                emailVo,
                new PasswordHash(hashedPassword),
                new FullName(request.FullName),
                new PreferredCurrency(request.PreferredCurrency),
                new TimezoneId(request.TimezoneId)
            );

            await _unitOfWork.Users.AddAsync(user);
            await _unitOfWork.SaveChangesAsync();

            var (device, webhookSecret) = await _userDeviceService.RegisterOrUpdateDeviceAsync(
                user.Id,
                request.DeviceName,
                request.DevicePlatform,
                request.DeviceIdentifier ?? $"INIT-{user.Id}"
            );

            return await IssueTokensAsync(user, device.Id, webhookSecret);
        }

        public async Task<AuthTokensResponse> LoginAsync(LoginRequest request)
        {
            var emailVo = new Email(request.Email);
            var user = await _unitOfWork.Users.GetByEmailAsync(emailVo.Value);

            if (user is null || !user.IsActive || !_passwordHasher.VerifyPassword(request.Password, user.PasswordHash.Value))
                throw new UnauthorizedAccessException("Credenciales inválidas o cuenta inactiva.");

            var (device, webhookSecret) = await _userDeviceService.RegisterOrUpdateDeviceAsync(
                user.Id,
                request.DeviceName,
                request.DevicePlatform,
                request.DeviceIdentifier
            );

            return await IssueTokensAsync(user, device.Id, webhookSecret);
        }

        public async Task DeactivateUserAsync(Guid userId)
        {
            var user = await _unitOfWork.Users.GetByIdAsync(userId);
            if (user is null) return;

            user.Deactivate();
            _unitOfWork.Users.Update(user);
            await _unitOfWork.UserRefreshTokens.RevokeAllUserTokensAsync(userId);
            await _unitOfWork.SaveChangesAsync();
        }

        private async Task<AuthTokensResponse> IssueTokensAsync(User user, Guid deviceId, string? rawWebhookSecret)
        {
            var (accessToken, jwtId, expiresAt) = _jwtTokenGenerator.GenerateAccessToken(user, deviceId);
            var rawRefreshToken = _jwtTokenGenerator.GenerateRefreshToken();
            var refreshTokenHash = _jwtTokenGenerator.ComputeSha256Hash(rawRefreshToken);

            var refreshTokenEntity = new UserRefreshToken(
                user.Id,
                deviceId,
                new TokenHash(refreshTokenHash),
                new JwtId(jwtId),
                new ExpiresAt(DateTimeOffset.UtcNow.AddDays(60))
            );

            await _unitOfWork.UserRefreshTokens.AddAsync(refreshTokenEntity);
            await _unitOfWork.SaveChangesAsync();

            return new AuthTokensResponse(
                user.Id,
                user.Email.Value,
                user.FullName.Value,
                accessToken,
                rawRefreshToken,
                expiresAt,
                deviceId,
                rawWebhookSecret
            );
        }
    }
}