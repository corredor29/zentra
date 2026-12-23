using System;
using System.Threading.Tasks;
using Application.Contracts.Services.Realtime;
using Application.DTOs.Budgets.Responses;
using Application.DTOs.Productivity.Responses;
using Application.DTOs.Transactions.Responses;
using Microsoft.AspNetCore.SignalR;
using Microsoft.Extensions.Logging;
using WebApi.Hubs;

namespace WebApi.Realtime
{
    public class SignalRRealtimeNotifier : IRealtimeNotifier
    {
        private readonly IHubContext<ZentraRealtimeHub> _hubContext;
        private readonly ILogger<SignalRRealtimeNotifier> _logger;

        public SignalRRealtimeNotifier(
            IHubContext<ZentraRealtimeHub> hubContext,
            ILogger<SignalRRealtimeNotifier> logger)
        {
            _hubContext = hubContext;
            _logger = logger;
        }

        public Task<bool> NotifyDailyLimitUpdatedAsync(Guid userId, DailySafeToSpendResponse dailyStatus)
            => SendAsync(userId, "DailyLimitUpdated", dailyStatus);

        public Task<bool> NotifyMobilePaymentCapturedAsync(Guid userId, PendingMobileNotificationResponse notification)
            => SendAsync(userId, "MobilePaymentCaptured", notification);

        public Task<bool> NotifyBudgetThresholdAlertAsync(Guid userId, CategoryBudgetStatusResponse budgetStatus)
            => SendAsync(userId, "BudgetThresholdAlert", budgetStatus);

        public Task<bool> NotifyWeeklyActivitySyncedAsync(Guid userId, WeeklyActivitySyncedEvent syncedEvent)
            => SendAsync(userId, "WeeklyActivitySynced", syncedEvent);

        private async Task<bool> SendAsync(Guid userId, string eventName, object payload)
        {
            try
            {
                await _hubContext.Clients.Group(ZentraRealtimeHub.GroupForUser(userId)).SendAsync(eventName, payload);
                return true;
            }
            catch (Exception ex)
            {
                // El cambio financiero ya quedó guardado: un fallo de WebSocket no debe convertirlo en error HTTP.
                _logger.LogWarning(ex, "No se pudo enviar el evento {EventName} al usuario {UserId}", eventName, userId);
                return false;
            }
        }
    }
}
