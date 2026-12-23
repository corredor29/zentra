using System.Linq;
using System;
using System.Collections.Generic;
using System.Security.Cryptography;
using System.Threading.Tasks;
using Application.Contracts.Repositories.Common;
using Application.Contracts.Services.Identity;
using Domain.Entities.Identity;
using Domain.ValueObjects.Identity.UserDevice;

namespace Application.Services.Identity
{
    public class UserDeviceService : IUserDeviceService
    {
        private const string AndroidPlatform = "ANDROID_APK";

        private readonly IUnitOfWork _unitOfWork;
        private readonly IPasswordHasher _passwordHasher;

        public UserDeviceService(IUnitOfWork unitOfWork, IPasswordHasher passwordHasher)
        {
            _unitOfWork = unitOfWork;
            _passwordHasher = passwordHasher;
        }

        public async Task<IReadOnlyList<UserDevice>> GetByUserIdAsync(Guid userId)
        {
            return await _unitOfWork.UserDevices.GetByUserIdAsync(userId);
        }

        public async Task<(UserDevice Device, string? RawWebhookSecret)> RegisterOrUpdateDeviceAsync(
            Guid userId,
            string deviceName,
            string devicePlatform,
            string deviceIdentifier)
        {
            var identifierVo = new DeviceIdentifier(deviceIdentifier);
            var existing = await _unitOfWork.UserDevices.GetByIdentifierAsync(userId, identifierVo.Value);

            if (existing is not null)
            {
                existing.RegisterActivity();
                existing.RestoreAuthorization();

                // El secreto solo se guarda como hash: al volver a entrar hay que emitir otro o la captura quedaría sin llave.
                var renewedSecret = existing.DevicePlatform.Value == AndroidPlatform ? CreateSecret() : null;
                if (renewedSecret is not null)
                    existing.AssignWebhookSecret(new WebhookSecretHash(_passwordHasher.HashPassword(renewedSecret)));

                _unitOfWork.UserDevices.Update(existing);
                await _unitOfWork.SaveChangesAsync();
                return (existing, renewedSecret);
            }

            var platformVo = new DevicePlatform(devicePlatform);
            var rawSecret = platformVo.Value == AndroidPlatform ? CreateSecret() : null;
            var secretHashVo = rawSecret is null ? null : new WebhookSecretHash(_passwordHasher.HashPassword(rawSecret));

            var newDevice = new UserDevice(
                userId,
                new DeviceName(deviceName),
                platformVo,
                identifierVo,
                secretHashVo
            );

            await _unitOfWork.UserDevices.AddAsync(newDevice);
            await _unitOfWork.SaveChangesAsync();

            return (newDevice, rawSecret);
        }

        public async Task<UserDevice?> AuthenticateWebhookAsync(string deviceIdentifier, string rawSecretKey)
        {
            // Dos cuentas pueden compartir el mismo teléfono: el secreto decide a cuál pertenece la captura
            var candidates = await _unitOfWork.UserDevices.GetAuthorizedByDeviceIdentifierAsync(deviceIdentifier);
            var device = candidates.FirstOrDefault(d =>
                d.WebhookSecretHash is not null &&
                _passwordHasher.VerifyPassword(rawSecretKey, d.WebhookSecretHash.Value));

            if (device is null)
                return null;

            device.RegisterActivity();
            _unitOfWork.UserDevices.Update(device);
            await _unitOfWork.SaveChangesAsync();
            return device;
        }

        public async Task<bool> IsAuthorizedAsync(Guid userId, Guid userDeviceId)
        {
            var device = await _unitOfWork.UserDevices.GetByIdAsync(userDeviceId);
            return device is not null && device.UserId == userId && device.IsAuthorized;
        }

        public async Task RevokeDeviceAsync(Guid userId, Guid userDeviceId)
        {
            var device = await _unitOfWork.UserDevices.GetByIdAsync(userDeviceId);
            if (device is null || device.UserId != userId)
                return;

            device.RevokeAuthorization();
            _unitOfWork.UserDevices.Update(device);
            await _unitOfWork.UserRefreshTokens.RevokeDeviceTokensAsync(device.Id);
            await _unitOfWork.SaveChangesAsync();
        }

        private static string CreateSecret() => Convert.ToBase64String(RandomNumberGenerator.GetBytes(32));
    }
}