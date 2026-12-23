using Application.DTOs.Auth.Responses;
using Application.DTOs.Budgets.Responses;
using Application.DTOs.DebtsAndGoals.Responses;
using Application.DTOs.Productivity.Responses;
using Application.DTOs.Simulations.Responses;
using Application.DTOs.Transactions.Responses;
using Domain.Entities.Budgets;
using Domain.Entities.DebtsAndGoals;
using Domain.Entities.Identity;
using Domain.Entities.Productivity;
using Domain.Entities.Simulations;
using Domain.Entities.Transactions;

namespace WebApi.Mappings
{
    // Evita serializar entidades de dominio: exponen hashes, navegaciones cíclicas y Value Objects anidados.
    public static class EntityResponseMappings
    {
        public static UserDeviceResponse ToResponse(this UserDevice entity) => new(
            entity.Id,
            entity.DeviceName.Value,
            entity.DevicePlatform.Value,
            entity.DeviceIdentifier.Value,
            entity.IsAuthorized,
            entity.LastActiveAt
        );

        public static CategoryResponse ToResponse(this Category entity) => new(
            entity.Id,
            entity.CategoryGroupId,
            entity.Name.Value,
            entity.ColorHex.Value,
            entity.IconName.Value,
            entity.IsActive
        );

        public static PeriodIncomeSourceResponse ToResponse(this PeriodIncomeSource entity) => new(
            entity.Id,
            entity.MonthlyPeriodId,
            entity.TargetAccountId,
            entity.SourceName.Value,
            entity.ExpectedAmount.Value,
            entity.ExpectedDay.Value,
            entity.IsConfirmed
        );

        public static BudgetReallocationResponse ToResponse(this BudgetReallocation entity) => new(
            entity.Id,
            entity.FromCategoryBudgetId,
            entity.ToCategoryBudgetId,
            entity.MovedAmount.Value,
            entity.Reason.Value,
            entity.ReallocatedAt
        );

        public static DebtTypeResponse ToResponse(this DebtType entity) => new(
            entity.Id,
            entity.Code.Value,
            entity.Name.Value,
            entity.RequiresAmortizationSchedule
        );

        public static CreditCardProfileResponse ToResponse(this CreditCardProfile entity) => new(
            entity.DebtId,
            entity.FinancialAccountId,
            entity.CreditLimit.Value,
            entity.BillingCutoffDay.Value,
            entity.PaymentDueDay.Value
        );

        public static ActivityTimeLogResponse ToResponse(this ActivityTimeLog entity) => new(
            entity.Id,
            entity.ActivityId,
            entity.StartedAt,
            entity.EndedAt,
            entity.ActualMinutes.Value
        );

        public static ActivityFinancialCommitmentResponse ToResponse(this ActivityFinancialCommitment entity) => new(
            entity.ActivityId,
            entity.BudgetCategoryId,
            entity.ReservedAmount.Value,
            entity.LinkedDebtInstallmentId,
            entity.ExecutedTransactionId
        );

        public static SimulationParameterResponse ToResponse(this SimulationParameterItem entity) => new(
            entity.ParameterKey.Value,
            entity.ParameterNumericValue.Value
        );

        public static TransactionDebtSettlementResponse ToResponse(this TransactionDebtSettlement entity) => new(
            entity.TransactionId,
            entity.DebtInstallmentId,
            entity.AmountApplied.Value
        );

        public static TransactionGoalDepositResponse ToResponse(this TransactionGoalDeposit entity) => new(
            entity.TransactionId,
            entity.SavingsGoalId
        );

        public static NotificationParserRuleResponse ToResponse(this NotificationParserRule entity) => new(
            entity.Id,
            entity.InstitutionId,
            entity.RuleName.Value,
            entity.RegexAmountPattern.Value,
            entity.RegexMerchantPattern.Value,
            entity.IsActive
        );
    }
}
