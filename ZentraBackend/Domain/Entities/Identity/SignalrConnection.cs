using System;
using Domain.ValueObjects.Identity.SignalrConnection;

namespace Domain.Entities.Identity
{
    public class SignalrConnection
    {
        public ConnectionId ConnectionId { get; private set; } = null!;
        public Guid UserId { get; private set; }
        public Guid? UserDeviceId { get; private set; }
        public DateTimeOffset ConnectedAt { get; private set; }

        public User User { get; private set; } = null!;
        public UserDevice? UserDevice { get; private set; }

        private SignalrConnection() { }

        public SignalrConnection(ConnectionId connectionId, Guid userId, Guid? userDeviceId = null)
        {
            if (userId == Guid.Empty)
                throw new ArgumentException("UserId cannot be empty.", nameof(userId));

            ConnectionId = connectionId ?? throw new ArgumentNullException(nameof(connectionId));
            UserId = userId;
            UserDeviceId = userDeviceId;
            ConnectedAt = DateTimeOffset.UtcNow;
        }
    }
}