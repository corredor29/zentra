using System;
using System.Threading.Tasks;
using Application.DTOs.Budgets.Responses;
using Application.DTOs.Productivity.Responses;
using Application.DTOs.Transactions.Responses;

namespace Application.Contracts.Services.Realtime
{
    // Puerto de salida: cada método devuelve false si el evento no se pudo enviar, sin lanzar excepción.
    public interface IRealtimeNotifier
    {
        Task<bool> NotifyDailyLimitUpdatedAsync(Guid userId, DailySafeToSpendResponse dailyStatus);
        Task<bool> NotifyMobilePaymentCapturedAsync(Guid userId, PendingMobileNotificationResponse notification);
        Task<bool> NotifyBudgetThresholdAlertAsync(Guid userId, CategoryBudgetStatusResponse budgetStatus);
        Task<bool> NotifyWeeklyActivitySyncedAsync(Guid userId, WeeklyActivitySyncedEvent syncedEvent);
    }
}
