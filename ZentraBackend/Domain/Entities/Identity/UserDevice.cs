using System;
using Domain.Common;
using Domain.ValueObjects.Identity.UserDevice;

namespace Domain.Entities.Identity
{
    public class UserDevice : BaseEntity
    {
        public Guid UserId { get; private set; }
        public DeviceName DeviceName { get; private set; } = null!;
        public DevicePlatform DevicePlatform { get; private set; } = null!;
        public DeviceIdentifier DeviceIdentifier { get; private set; } = null!;
        public WebhookSecretHash? WebhookSecretHash { get; private set; }
        public bool IsAuthorized { get; private set; }
        public DateTimeOffset LastActiveAt { get; private set; }

        public User User { get; private set; } = null!;

        private UserDevice() { }

        public UserDevice(
            Guid userId,
            DeviceName deviceName,
            DevicePlatform devicePlatform,
            DeviceIdentifier deviceIdentifier,
            WebhookSecretHash? webhookSecretHash = null)
        {
            if (userId == Guid.Empty)
                throw new ArgumentException("UserId cannot be empty.", nameof(userId));

            UserId = userId;
            DeviceName = deviceName ?? throw new ArgumentNullException(nameof(deviceName));
            DevicePlatform = devicePlatform ?? throw new ArgumentNullException(nameof(devicePlatform));
            DeviceIdentifier = deviceIdentifier ?? throw new ArgumentNullException(nameof(deviceIdentifier));
            WebhookSecretHash = webhookSecretHash;
            IsAuthorized = true;
            LastActiveAt = DateTimeOffset.UtcNow;
        }

        public void RegisterActivity() => LastActiveAt = DateTimeOffset.UtcNow;

        public void AssignWebhookSecret(WebhookSecretHash secretHash)
        {
            WebhookSecretHash = secretHash ?? throw new ArgumentNullException(nameof(secretHash));
        }

        public void RevokeAuthorization() => IsAuthorized = false;
        public void RestoreAuthorization() => IsAuthorized = true;
    }
}