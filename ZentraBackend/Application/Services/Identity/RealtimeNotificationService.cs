using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Application.Contracts.Repositories.Common;
using Application.Contracts.Services.Identity;
using Application.DTOs.Auth.Responses;
using Domain.Entities.Identity;
using Domain.ValueObjects.Identity.RealtimeNotification;

namespace Application.Services.Identity
{
    public class RealtimeNotificationService : IRealtimeNotificationService
    {
        private readonly IUnitOfWork _unitOfWork;

        public RealtimeNotificationService(IUnitOfWork unitOfWork)
        {
            _unitOfWork = unitOfWork;
        }

        public async Task<IReadOnlyList<RealtimeNotificationResponse>> GetUnreadByUserIdAsync(Guid userId)
        {
            var notifications = await _unitOfWork.RealtimeNotifications.GetUnreadByUserIdAsync(userId);
            return notifications.Select(ToDto).ToList();
        }

        public async Task<RealtimeNotificationResponse> CreateAsync(
            Guid userId,
            string eventType,
            string title,
            string message,
            Guid? referenceEntityId = null)
        {
            var notification = new RealtimeNotification(
                userId,
                new NotificationEventType(eventType),
                new NotificationTitle(title),
                new NotificationMessage(message),
                referenceEntityId
            );

            await _unitOfWork.RealtimeNotifications.AddAsync(notification);
            await _unitOfWork.SaveChangesAsync();

            return ToDto(notification);
        }

        public async Task MarkAsDeliveredAsync(Guid notificationId)
        {
            var notification = await _unitOfWork.RealtimeNotifications.GetByIdAsync(notificationId);
            if (notification is null)
                return;

            notification.MarkAsDelivered();
            _unitOfWork.RealtimeNotifications.Update(notification);
            await _unitOfWork.SaveChangesAsync();
        }

        public async Task MarkAsReadAsync(Guid userId, Guid notificationId)
        {
            var notification = await _unitOfWork.RealtimeNotifications.GetByIdAsync(notificationId);
            if (notification is null || notification.UserId != userId)
                return;

            notification.MarkAsRead();
            _unitOfWork.RealtimeNotifications.Update(notification);
            await _unitOfWork.SaveChangesAsync();
        }

        private static RealtimeNotificationResponse ToDto(RealtimeNotification notification) => new(
            notification.Id,
            notification.EventType.Value,
            notification.Title.Value,
            notification.Message.Value,
            notification.ReferenceEntityId,
            notification.IsRead,
            notification.CreatedAt
        );
    }
}