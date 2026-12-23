using System;
using Domain.Common;
using Domain.Entities.Catalogs;
using Domain.ValueObjects.Transactions.NotificationParserRule;

namespace Domain.Entities.Transactions
{
    public class NotificationParserRule : BaseEntity
    {
        public Guid InstitutionId { get; private set; }
        public RuleName RuleName { get; private set; } = null!;
        public RegexAmountPattern RegexAmountPattern { get; private set; } = null!;
        public RegexMerchantPattern RegexMerchantPattern { get; private set; } = null!;
        public bool IsActive { get; private set; }

        public FinancialInstitution Institution { get; private set; } = null!;

        private NotificationParserRule() { }

        public NotificationParserRule(
            Guid institutionId,
            RuleName ruleName,
            RegexAmountPattern regexAmountPattern,
            RegexMerchantPattern regexMerchantPattern)
        {
            if (institutionId == Guid.Empty)
                throw new ArgumentException("InstitutionId cannot be empty.", nameof(institutionId));

            InstitutionId = institutionId;
            RuleName = ruleName ?? throw new ArgumentNullException(nameof(ruleName));
            RegexAmountPattern = regexAmountPattern ?? throw new ArgumentNullException(nameof(regexAmountPattern));
            RegexMerchantPattern = regexMerchantPattern ?? throw new ArgumentNullException(nameof(regexMerchantPattern));
            IsActive = true;
        }

        public void UpdatePatterns(RegexAmountPattern amountPattern, RegexMerchantPattern merchantPattern)
        {
            RegexAmountPattern = amountPattern ?? throw new ArgumentNullException(nameof(amountPattern));
            RegexMerchantPattern = merchantPattern ?? throw new ArgumentNullException(nameof(merchantPattern));
        }

        public void Deactivate() => IsActive = false;
        public void Activate() => IsActive = true;
    }
}