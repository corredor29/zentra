using System;

namespace Application.DTOs.Transactions.Requests
{
    public record ReconcileMobileNotificationRequest(
        Guid NotificationLogId,
        Guid MonthlyPeriodId,
        Guid FinancialAccountId,
        Guid CategoryId,
        bool SaveCategoryAsDefaultForMerchant = true
    );
}