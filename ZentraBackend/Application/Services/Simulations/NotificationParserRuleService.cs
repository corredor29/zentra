using System;
using System.Collections.Generic;
using System.Globalization;
using System.Text.RegularExpressions;
using System.Threading.Tasks;
using Application.Contracts.Repositories.Common;
using Application.Contracts.Services.Transactions;
using Domain.Entities.Transactions;

namespace Application.Services.Transactions
{
    public class NotificationParserRuleService : INotificationParserRuleService
    {
        public const string UnknownMerchantName = "Comercio por clasificar";

        private const int MaxMerchantNameLength = 120;

        private static readonly Regex InflowPattern = new(
            @"\b(recibiste|te\s+(enviaron|envi[oó]|consignaron|consign[oó]|transfirieron|transfiri[oó]|abonaron|abon[oó]|pagaron|pag[oó]))\b",
            RegexOptions.IgnoreCase | RegexOptions.CultureInvariant);

        private static readonly Regex OutflowPattern = new(
            @"\b(pagaste|compraste|compra|enviaste|transferiste|retiraste|retiro)\b",
            RegexOptions.IgnoreCase | RegexOptions.CultureInvariant);

        private readonly IUnitOfWork _unitOfWork;

        public NotificationParserRuleService(IUnitOfWork unitOfWork)
        {
            _unitOfWork = unitOfWork;
        }

        public async Task<IReadOnlyList<NotificationParserRule>> GetActiveByInstitutionIdAsync(Guid institutionId)
        {
            return await _unitOfWork.NotificationParserRules.GetActiveByInstitutionIdAsync(institutionId);
        }

        // "Te enviaron $50.000" tiene monto igual que una compra, pero registrarlo como gasto falsearía el tope diario
        public bool IsInflow(string rawText)
            => InflowPattern.IsMatch(rawText) && !OutflowPattern.IsMatch(rawText);

        public async Task<(decimal Amount, string MerchantName, Guid MatchedRuleId)?> TryParseNotificationAsync(
            Guid institutionId,
            string rawText)
        {
            if (string.IsNullOrWhiteSpace(rawText))
                return null;

            var rules = await _unitOfWork.NotificationParserRules.GetActiveByInstitutionIdAsync(institutionId);

            foreach (var rule in rules)
            {
                var amountMatch = Regex.Match(rawText, rule.RegexAmountPattern.Value, RegexOptions.IgnoreCase);
                var merchantMatch = Regex.Match(rawText, rule.RegexMerchantPattern.Value, RegexOptions.IgnoreCase);

                if (amountMatch.Success && amountMatch.Groups.Count > 1)
                {
                    var rawAmount = amountMatch.Groups[1].Value;
                    var parsedAmount = ParseColombianCurrency(rawAmount);

                    if (parsedAmount > 0)
                    {
                        var merchantName = (merchantMatch.Success && merchantMatch.Groups.Count > 1)
                            ? NormalizeMerchantName(merchantMatch.Groups[1].Value)
                            : UnknownMerchantName;

                        return (parsedAmount, merchantName, rule.Id);
                    }
                }
            }

            return null;
        }

        private static string NormalizeMerchantName(string rawName)
        {
            var collapsed = Regex.Replace(rawName, @"\s+", " ").Trim().TrimEnd('.', ',', '-', '&', ' ');

            if (collapsed.Length == 0)
                return UnknownMerchantName;

            return collapsed.Length > MaxMerchantNameLength
                ? collapsed[..MaxMerchantNameLength].TrimEnd()
                : collapsed;
        }

        private static decimal ParseColombianCurrency(string rawNumber)
        {
            var cleaned = rawNumber.Replace("$", "").Replace(" ", "").Trim().TrimEnd('.', ',');

            if (cleaned.Contains('.') && cleaned.Contains(','))
            {
                cleaned = cleaned.Replace(".", "").Replace(',', '.');
            }
            else if (cleaned.Contains('.'))
            {
                var parts = cleaned.Split('.');
                if (parts[^1].Length == 3)
                    cleaned = cleaned.Replace(".", "");
            }
            else if (cleaned.Contains(','))
            {
                var parts = cleaned.Split(',');
                if (parts[^1].Length == 3)
                    cleaned = cleaned.Replace(",", "");
                else
                    cleaned = cleaned.Replace(',', '.');
            }

            return decimal.TryParse(cleaned, NumberStyles.Any, CultureInfo.InvariantCulture, out var result)
                ? result
                : 0m;
        }
    }
}