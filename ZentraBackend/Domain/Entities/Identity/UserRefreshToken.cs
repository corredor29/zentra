using System;
using Domain.Common;
using Domain.ValueObjects.Identity.UserRefreshToken;

namespace Domain.Entities.Identity
{
    public class UserRefreshToken : BaseEntity
    {
        public Guid UserId { get; private set; }
        public Guid UserDeviceId { get; private set; }
        public TokenHash TokenHash { get; private set; } = null!;
        public JwtId JwtId { get; private set; } = null!;
        public ExpiresAt ExpiresAt { get; private set; } = null!;
        public bool IsRevoked { get; private set; }
        public TokenHash? ReplacedByTokenHash { get; private set; }
        public DateTimeOffset CreatedAt { get; private set; }

        public User User { get; private set; } = null!;
        public UserDevice UserDevice { get; private set; } = null!;

        private UserRefreshToken() { }

        public UserRefreshToken(
            Guid userId,
            Guid userDeviceId,
            TokenHash tokenHash,
            JwtId jwtId,
            ExpiresAt expiresAt)
        {
            if (userId == Guid.Empty)
                throw new ArgumentException("UserId cannot be empty.", nameof(userId));
            if (userDeviceId == Guid.Empty)
                throw new ArgumentException("UserDeviceId cannot be empty.", nameof(userDeviceId));

            UserId = userId;
            UserDeviceId = userDeviceId;
            TokenHash = tokenHash ?? throw new ArgumentNullException(nameof(tokenHash));
            JwtId = jwtId ?? throw new ArgumentNullException(nameof(jwtId));
            ExpiresAt = expiresAt ?? throw new ArgumentNullException(nameof(expiresAt));
            IsRevoked = false;
            CreatedAt = DateTimeOffset.UtcNow;
        }

        public bool IsExpired() => DateTimeOffset.UtcNow >= ExpiresAt.Value;
        public bool IsActive() => !IsRevoked && !IsExpired();

        public void Revoke(TokenHash? replacedBy = null)
        {
            IsRevoked = true;
            ReplacedByTokenHash = replacedBy;
        }
    }
}