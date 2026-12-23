using System;

namespace Application.DTOs.Transactions.Responses
{
    public record PendingMobileNotificationResponse(
        Guid LogId,
        string InstitutionName,
        string RawNotificationText,
        decimal ExtractedAmount,
        string ExtractedMerchantName,
        Guid? SuggestedCategoryId,
        DateTimeOffset CapturedAt,
        Guid? GeneratedTransactionId = null
    );
}