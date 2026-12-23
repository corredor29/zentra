using System;
using Domain.Common;
using Domain.ValueObjects.Identity.RealtimeNotification;

namespace Domain.Entities.Identity
{
    public class RealtimeNotification : BaseEntity
    {
        public Guid UserId { get; private set; }
        public NotificationEventType EventType { get; private set; } = null!;
        public NotificationTitle Title { get; private set; } = null!;
        public NotificationMessage Message { get; private set; } = null!;
        public Guid? ReferenceEntityId { get; private set; }
        public bool IsDeliveredViaSignalr { get; private set; }
        public bool IsRead { get; private set; }
        public DateTimeOffset CreatedAt { get; private set; }
        public ReadAt? ReadAt { get; private set; }

        public User User { get; private set; } = null!;

        private RealtimeNotification() { }

        public RealtimeNotification(
            Guid userId,
            NotificationEventType eventType,
            NotificationTitle title,
            NotificationMessage message,
            Guid? referenceEntityId = null)
        {
            if (userId == Guid.Empty)
                throw new ArgumentException("UserId cannot be empty.", nameof(userId));

            UserId = userId;
            EventType = eventType ?? throw new ArgumentNullException(nameof(eventType));
            Title = title ?? throw new ArgumentNullException(nameof(title));
            Message = message ?? throw new ArgumentNullException(nameof(message));
            ReferenceEntityId = referenceEntityId;
            IsDeliveredViaSignalr = false;
            IsRead = false;
            CreatedAt = DateTimeOffset.UtcNow;
        }

        public void MarkAsDelivered() => IsDeliveredViaSignalr = true;

        public void MarkAsRead()
        {
            if (!IsRead)
            {
                IsRead = true;
                ReadAt = new ReadAt(DateTimeOffset.UtcNow);
            }
        }
    }
}