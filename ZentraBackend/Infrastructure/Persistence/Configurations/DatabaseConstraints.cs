using Domain.Entities.Budgets;
using Domain.Entities.Catalogs;
using Domain.Entities.DebtsAndGoals;
using Domain.Entities.Identity;
using Domain.Entities.Productivity;
using Domain.Entities.Simulations;
using Domain.Entities.Transactions;
using Microsoft.EntityFrameworkCore;

namespace Infrastructure.Persistence.Configurations
{
    // Última barrera de las reglas del dominio: protege los datos de scripts y ediciones manuales que no pasan por la API.
    public static class DatabaseConstraints
    {
        public static void Apply(ModelBuilder model)
        {
            Check<UserDevice>(model, "device_platform", "device_platform IN ('ANDROID_APK', 'WEB_DESKTOP', 'WEB_MOBILE')");

            Check<CategoryGroup>(model, "suggested_income_percentage", "suggested_income_percentage BETWEEN 0 AND 100");

            Check<MonthlyPeriod>(model, "month", "month BETWEEN 1 AND 12");
            Check<PeriodIncomeSource>(model, "expected_amount", "expected_amount > 0");
            Check<PeriodIncomeSource>(model, "expected_day", "expected_day BETWEEN 1 AND 31");
            Check<CategoryBudget>(model, "initial_assigned_limit", "initial_assigned_limit >= 0");
            Check<CategoryBudget>(model, "alert_threshold_percent", "alert_threshold_percent BETWEEN 1 AND 100");
            Check<BudgetReallocation>(model, "moved_amount", "moved_amount > 0");
            Check<BudgetReallocation>(model, "different_budgets", "from_category_budget_id <> to_category_budget_id");

            Check<Debt>(model, "principal_amount", "principal_amount > 0");
            Check<Debt>(model, "interest_rate_monthly", "interest_rate_monthly >= 0");
            Check<CreditCardProfile>(model, "credit_limit", "credit_limit > 0");
            Check<CreditCardProfile>(model, "billing_cutoff_day", "billing_cutoff_day BETWEEN 1 AND 31");
            Check<CreditCardProfile>(model, "payment_due_day", "payment_due_day BETWEEN 1 AND 31");
            Check<DebtInstallment>(model, "installment_number", "installment_number >= 1");
            Check<DebtInstallment>(model, "principal_portion", "principal_portion >= 0");
            Check<DebtInstallment>(model, "interest_portion", "interest_portion >= 0");
            Check<SavingsGoal>(model, "total_target_cost", "total_target_cost > 0");
            Check<SavingsGoalMilestone>(model, "target_amount", "target_amount > 0");

            Check<SimulationScenario>(model, "target_amount", "target_amount > 0");
            Check<SimulationScenario>(model, "simulated_months", "simulated_months >= 1");
            Check<SimulationCategoryCut>(model, "suggested_cut_amount", "suggested_cut_amount > 0");

            Check<Transaction>(model, "total_amount", "total_amount > 0");
            Check<TransactionCategorySplit>(model, "allocated_amount", "allocated_amount > 0");
            Check<TransactionDebtSettlement>(model, "amount_applied", "amount_applied > 0");

            Check<Activity>(model, "estimated_duration_minutes", "estimated_duration_minutes > 0");
            Check<Activity>(model, "cognitive_load_level", "cognitive_load_level BETWEEN 1 AND 3");
            Check<ActivitySchedule>(model, "day_of_week", "day_of_week BETWEEN 1 AND 7");
            Check<ActivityTimeLog>(model, "actual_minutes", "actual_minutes > 0");
            Check<ActivityFinancialCommitment>(model, "reserved_amount", "reserved_amount > 0");

            model.Entity<Transaction>().HasIndex(x => new { x.MonthlyPeriodId, x.OccurredAt }).IsDescending(false, true);
            model.Entity<MobileNotificationLog>().HasIndex(x => x.UserDeviceId, "ix_mobile_notification_logs_unreconciled").HasFilter("is_reconciled = FALSE");
            model.Entity<RealtimeNotification>().HasIndex(x => new { x.UserId, x.CreatedAt }).IsDescending(false, true).HasFilter("is_read = FALSE");
            model.Entity<ActivitySchedule>().HasIndex(x => new { x.WeekMondayDate, x.DayOfWeek, x.ListSortOrder });
            model.Entity<DebtInstallment>().HasIndex(x => x.DueDate).HasFilter("is_paid = FALSE");
        }

        private static void Check<T>(ModelBuilder model, string name, string sql) where T : class
        {
            var entity = model.Entity<T>();
            entity.ToTable(table => table.HasCheckConstraint($"ck_{entity.Metadata.GetTableName()}_{name}", sql));
        }
    }
}
