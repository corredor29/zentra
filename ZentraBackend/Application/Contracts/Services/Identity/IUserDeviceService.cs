using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using Domain.Entities.Identity;

namespace Application.Contracts.Services.Identity
{
    public interface IUserDeviceService
    {
        Task<IReadOnlyList<UserDevice>> GetByUserIdAsync(Guid userId);
        Task<(UserDevice Device, string? RawWebhookSecret)> RegisterOrUpdateDeviceAsync(
            Guid userId,
            string deviceName,
            string devicePlatform,
            string deviceIdentifier);
        Task<bool> ValidateWebhookSecretAsync(string deviceIdentifier, string rawSecretKey);
        Task RevokeDeviceAsync(Guid userId, Guid userDeviceId);
    }
}