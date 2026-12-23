using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using Application.DTOs.Auth.Responses;

namespace Application.Contracts.Services.Identity
{
    public interface IRealtimeNotificationService
    {
        Task<IReadOnlyList<RealtimeNotificationResponse>> GetUnreadByUserIdAsync(Guid userId);
        Task<RealtimeNotificationResponse> CreateAsync(
            Guid userId,
            string eventType,
            string title,
            string message,
            Guid? referenceEntityId = null);
        Task MarkAsDeliveredAsync(Guid notificationId);
        Task MarkAsReadAsync(Guid userId, Guid notificationId);
    }
}