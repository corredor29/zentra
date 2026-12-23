using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using Application.DTOs.Transactions.Responses;

namespace Application.Contracts.Services.Realtime
{
    public interface IRealtimeEventPublisher
    {
        Task PublishDailyLimitUpdatedAsync(Guid userId, Guid monthlyPeriodId);
        Task PublishCurrentDailyLimitUpdatedAsync(Guid userId);
        Task PublishMobilePaymentCapturedAsync(Guid userId, PendingMobileNotificationResponse notification);
        Task PublishWeeklyActivitySyncedAsync(Guid userId, Guid activityId, DateOnly? previousWeekMondayDate = null);

        // Se toma la foto antes del cambio para alertar solo cuando el semáforo empeora, no en cada gasto.
        Task<IReadOnlyDictionary<Guid, string>> CaptureBudgetLevelsAsync(Guid userId, Guid monthlyPeriodId, IEnumerable<Guid> categoryIds);
        Task<IReadOnlyDictionary<Guid, string>> CaptureCurrentBudgetLevelsAsync(Guid userId, IEnumerable<Guid> categoryIds);
        Task PublishBudgetThresholdCrossingsAsync(Guid userId, IReadOnlyDictionary<Guid, string> levelsBefore);
    }
}
