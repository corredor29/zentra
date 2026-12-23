using System;
using Domain.Common;
using Domain.Entities.Identity;
using Domain.ValueObjects.Transactions.MobileNotificationLog;

namespace Domain.Entities.Transactions
{
    public class MobileNotificationLog : BaseEntity
    {
        public const int MaxClientEventIdLength = 100;

        public Guid UserDeviceId { get; private set; }
        public Guid? MatchedRuleId { get; private set; }
        public string? ClientEventId { get; private set; }
        public RawNotificationText RawNotificationText { get; private set; } = null!;
        public ExtractedAmount ExtractedAmount { get; private set; } = null!;
        public ExtractedMerchantName ExtractedMerchantName { get; private set; } = null!;
        public bool IsReconciled { get; private set; }
        public Guid? GeneratedTransactionId { get; private set; }
        public DateTimeOffset CapturedAt { get; private set; }

        public UserDevice UserDevice { get; private set; } = null!;
        public NotificationParserRule? MatchedRule { get; private set; }
        public Transaction? GeneratedTransaction { get; private set; }

        private MobileNotificationLog() { }

        public MobileNotificationLog(
            Guid userDeviceId,
            RawNotificationText rawNotificationText,
            ExtractedAmount extractedAmount,
            ExtractedMerchantName extractedMerchantName,
            Guid? matchedRuleId = null,
            string? clientEventId = null,
            DateTimeOffset? capturedAt = null)
        {
            if (clientEventId is { Length: 0 or > MaxClientEventIdLength })
                throw new ArgumentException($"ClientEventId must have between 1 and {MaxClientEventIdLength} characters.", nameof(clientEventId));
            if (userDeviceId == Guid.Empty)
                throw new ArgumentException("UserDeviceId cannot be empty.", nameof(userDeviceId));

            UserDeviceId = userDeviceId;
            MatchedRuleId = matchedRuleId;
            RawNotificationText = rawNotificationText ?? throw new ArgumentNullException(nameof(rawNotificationText));
            ExtractedAmount = extractedAmount ?? throw new ArgumentNullException(nameof(extractedAmount));
            ExtractedMerchantName = extractedMerchantName ?? throw new ArgumentNullException(nameof(extractedMerchantName));
            IsReconciled = false;
            ClientEventId = clientEventId;
            CapturedAt = capturedAt ?? DateTimeOffset.UtcNow;
        }

        public void ReconcileWithTransaction(Guid transactionId)
        {
            if (transactionId == Guid.Empty)
                throw new ArgumentException("TransactionId cannot be empty.", nameof(transactionId));

            GeneratedTransactionId = transactionId;
            IsReconciled = true;
        }
    }
}