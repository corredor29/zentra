using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using Application.DTOs.Transactions.Requests;
using Application.DTOs.Transactions.Responses;

namespace Application.Contracts.Services.Transactions
{
    public interface IMobileNotificationLogService
    {
        Task<IReadOnlyList<PendingMobileNotificationResponse>> GetUnreconciledByUserIdAsync(Guid userId);
        /// <summary>Procesa la notificación del APK. AutoReconciled=true si el comercio ya tenía categoría por defecto.</summary>
        Task<CaptureMobileNotificationResponse> CaptureAsync(CaptureMobileNotificationRequest request);
        Task<TransactionResponse> ReconcileAsync(Guid userId, ReconcileMobileNotificationRequest request);
        Task DismissAsync(Guid userId, Guid notificationLogId);
    }
}