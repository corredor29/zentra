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
        Task<UserDevice?> AuthenticateWebhookAsync(string deviceIdentifier, string rawSecretKey);
        Task<bool> IsAuthorizedAsync(Guid userId, Guid userDeviceId);
        Task RevokeDeviceAsync(Guid userId, Guid userDeviceId);
    }
}