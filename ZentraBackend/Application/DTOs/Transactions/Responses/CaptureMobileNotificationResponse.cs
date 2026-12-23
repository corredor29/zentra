namespace Application.DTOs.Transactions.Responses
{
    public record CaptureMobileNotificationResponse(
        string Outcome,
        PendingMobileNotificationResponse? Log
    );

    public static class CaptureOutcomes
    {
        public const string AutoReconciled = "AUTO_RECONCILED";
        public const string PendingReconciliation = "PENDING_RECONCILIATION";
        public const string Duplicate = "DUPLICATE";
        public const string Ignored = "IGNORED";
        public const string InflowIgnored = "INFLOW_IGNORED";
    }
}
