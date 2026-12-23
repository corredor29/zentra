namespace Application.DTOs.Transactions.Requests
{
    public record CaptureMobileNotificationRequest(
        string DeviceIdentifier,
        string WebhookSecretKey,
        string AndroidPackageName,
        string RawNotificationText
    );
}