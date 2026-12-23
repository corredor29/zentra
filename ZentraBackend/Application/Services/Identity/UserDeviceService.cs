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
                _unitOfWork.UserDevices.Update(existing);
                await _unitOfWork.SaveChangesAsync();
                return (existing, null);
            }

            var platformVo = new DevicePlatform(devicePlatform);
            string? rawSecret = null;
            WebhookSecretHash? secretHashVo = null;

            if (platformVo.Value == "ANDROID_APK")
            {
                rawSecret = Convert.ToBase64String(RandomNumberGenerator.GetBytes(32));
                secretHashVo = new WebhookSecretHash(_passwordHasher.HashPassword(rawSecret));
            }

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

        public async Task<bool> ValidateWebhookSecretAsync(string deviceIdentifier, string rawSecretKey)
        {
            var device = await _unitOfWork.UserDevices.GetAuthorizedByDeviceIdentifierAsync(deviceIdentifier);
            if (device is null || !device.IsAuthorized || device.WebhookSecretHash is null)
                return false;

            var isValid = _passwordHasher.VerifyPassword(rawSecretKey, device.WebhookSecretHash.Value);
            if (isValid)
            {
                device.RegisterActivity();
                _unitOfWork.UserDevices.Update(device);
                await _unitOfWork.SaveChangesAsync();
            }

            return isValid;
        }

        public async Task RevokeDeviceAsync(Guid userId, Guid userDeviceId)
        {
            var device = await _unitOfWork.UserDevices.GetByIdAsync(userDeviceId);
            if (device is null || device.UserId != userId)
                return;

            device.RevokeAuthorization();
            _unitOfWork.UserDevices.Update(device);
            await _unitOfWork.SaveChangesAsync();
        }
    }
}