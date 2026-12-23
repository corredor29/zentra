using System;

namespace Application.DTOs.Auth.Responses
{
    public record RealtimeNotificationResponse(
        Guid Id,
        string EventType,
        string Title,
        string Message,
        Guid? ReferenceEntityId,
        bool IsRead,
        DateTimeOffset CreatedAt
    );
}