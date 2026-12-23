using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Infrastructure.Persistence.Migrations
{
    /// <inheritdoc />
    public partial class ProductionHardening : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropIndex(
                name: "ix_transactions_monthly_period_id",
                table: "transactions");

            migrationBuilder.DropIndex(
                name: "ix_realtime_notifications_user_id",
                table: "realtime_notifications");

            migrationBuilder.DropIndex(
                name: "ix_mobile_notification_logs_user_device_id",
                table: "mobile_notification_logs");

            migrationBuilder.AddColumn<string>(
                name: "client_event_id",
                table: "mobile_notification_logs",
                type: "character varying(100)",
                maxLength: 100,
                nullable: true);

            migrationBuilder.AddCheckConstraint(
                name: "ck_user_devices_device_platform",
                table: "user_devices",
                sql: "device_platform IN ('ANDROID_APK', 'WEB_DESKTOP', 'WEB_MOBILE')");

            migrationBuilder.CreateIndex(
                name: "ix_transactions_monthly_period_id_occurred_at",
                table: "transactions",
                columns: new[] { "monthly_period_id", "occurred_at" },
                descending: new[] { false, true });

            migrationBuilder.AddCheckConstraint(
                name: "ck_transactions_total_amount",
                table: "transactions",
                sql: "total_amount > 0");

            migrationBuilder.AddCheckConstraint(
                name: "ck_transaction_debt_settlements_amount_applied",
                table: "transaction_debt_settlements",
                sql: "amount_applied > 0");

            migrationBuilder.AddCheckConstraint(
                name: "ck_transaction_category_splits_allocated_amount",
                table: "transaction_category_splits",
                sql: "allocated_amount > 0");

            migrationBuilder.AddCheckConstraint(
                name: "ck_simulation_scenarios_simulated_months",
                table: "simulation_scenarios",
                sql: "simulated_months >= 1");

            migrationBuilder.AddCheckConstraint(
                name: "ck_simulation_scenarios_target_amount",
                table: "simulation_scenarios",
                sql: "target_amount > 0");

            migrationBuilder.AddCheckConstraint(
                name: "ck_simulation_category_cuts_suggested_cut_amount",
                table: "simulation_category_cuts",
                sql: "suggested_cut_amount > 0");

            migrationBuilder.AddCheckConstraint(
                name: "ck_savings_goals_total_target_cost",
                table: "savings_goals",
                sql: "total_target_cost > 0");

            migrationBuilder.AddCheckConstraint(
                name: "ck_savings_goal_milestones_target_amount",
                table: "savings_goal_milestones",
                sql: "target_amount > 0");

            migrationBuilder.CreateIndex(
                name: "ix_realtime_notifications_user_id_created_at",
                table: "realtime_notifications",
                columns: new[] { "user_id", "created_at" },
                descending: new[] { false, true },
                filter: "is_read = FALSE");

            migrationBuilder.AddCheckConstraint(
                name: "ck_period_income_sources_expected_amount",
                table: "period_income_sources",
                sql: "expected_amount > 0");

            migrationBuilder.AddCheckConstraint(
                name: "ck_period_income_sources_expected_day",
                table: "period_income_sources",
                sql: "expected_day BETWEEN 1 AND 31");

            migrationBuilder.AddCheckConstraint(
                name: "ck_monthly_periods_month",
                table: "monthly_periods",
                sql: "month BETWEEN 1 AND 12");

            migrationBuilder.CreateIndex(
                name: "ix_mobile_notification_logs_user_device_id",
                table: "mobile_notification_logs",
                column: "user_device_id",
                filter: "is_reconciled = FALSE");

            migrationBuilder.CreateIndex(
                name: "ix_mobile_notification_logs_user_device_id_client_event_id",
                table: "mobile_notification_logs",
                columns: new[] { "user_device_id", "client_event_id" },
                unique: true,
                filter: "client_event_id IS NOT NULL");

            migrationBuilder.AddCheckConstraint(
                name: "ck_debts_interest_rate_monthly",
                table: "debts",
                sql: "interest_rate_monthly >= 0");

            migrationBuilder.AddCheckConstraint(
                name: "ck_debts_principal_amount",
                table: "debts",
                sql: "principal_amount > 0");

            migrationBuilder.CreateIndex(
                name: "ix_debt_installments_due_date",
                table: "debt_installments",
                column: "due_date",
                filter: "is_paid = FALSE");

            migrationBuilder.AddCheckConstraint(
                name: "ck_debt_installments_installment_number",
                table: "debt_installments",
                sql: "installment_number >= 1");

            migrationBuilder.AddCheckConstraint(
                name: "ck_debt_installments_interest_portion",
                table: "debt_installments",
                sql: "interest_portion >= 0");

            migrationBuilder.AddCheckConstraint(
                name: "ck_debt_installments_principal_portion",
                table: "debt_installments",
                sql: "principal_portion >= 0");

            migrationBuilder.AddCheckConstraint(
                name: "ck_credit_card_profiles_billing_cutoff_day",
                table: "credit_card_profiles",
                sql: "billing_cutoff_day BETWEEN 1 AND 31");

            migrationBuilder.AddCheckConstraint(
                name: "ck_credit_card_profiles_credit_limit",
                table: "credit_card_profiles",
                sql: "credit_limit > 0");

            migrationBuilder.AddCheckConstraint(
                name: "ck_credit_card_profiles_payment_due_day",
                table: "credit_card_profiles",
                sql: "payment_due_day BETWEEN 1 AND 31");

            migrationBuilder.AddCheckConstraint(
                name: "ck_category_groups_suggested_income_percentage",
                table: "category_groups",
                sql: "suggested_income_percentage BETWEEN 0 AND 100");

            migrationBuilder.AddCheckConstraint(
                name: "ck_category_budgets_alert_threshold_percent",
                table: "category_budgets",
                sql: "alert_threshold_percent BETWEEN 1 AND 100");

            migrationBuilder.AddCheckConstraint(
                name: "ck_category_budgets_initial_assigned_limit",
                table: "category_budgets",
                sql: "initial_assigned_limit >= 0");

            migrationBuilder.AddCheckConstraint(
                name: "ck_budget_reallocations_different_budgets",
                table: "budget_reallocations",
                sql: "from_category_budget_id <> to_category_budget_id");

            migrationBuilder.AddCheckConstraint(
                name: "ck_budget_reallocations_moved_amount",
                table: "budget_reallocations",
                sql: "moved_amount > 0");

            migrationBuilder.AddCheckConstraint(
                name: "ck_activity_time_logs_actual_minutes",
                table: "activity_time_logs",
                sql: "actual_minutes > 0");

            migrationBuilder.CreateIndex(
                name: "ix_activity_schedules_week_monday_date_day_of_week_list_sort_o",
                table: "activity_schedules",
                columns: new[] { "week_monday_date", "day_of_week", "list_sort_order" });

            migrationBuilder.AddCheckConstraint(
                name: "ck_activity_schedules_day_of_week",
                table: "activity_schedules",
                sql: "day_of_week BETWEEN 1 AND 7");

            migrationBuilder.AddCheckConstraint(
                name: "ck_activity_financial_commitments_reserved_amount",
                table: "activity_financial_commitments",
                sql: "reserved_amount > 0");

            migrationBuilder.AddCheckConstraint(
                name: "ck_activities_cognitive_load_level",
                table: "activities",
                sql: "cognitive_load_level BETWEEN 1 AND 3");

            migrationBuilder.AddCheckConstraint(
                name: "ck_activities_estimated_duration_minutes",
                table: "activities",
                sql: "estimated_duration_minutes > 0");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropCheckConstraint(
                name: "ck_user_devices_device_platform",
                table: "user_devices");

            migrationBuilder.DropIndex(
                name: "ix_transactions_monthly_period_id_occurred_at",
                table: "transactions");

            migrationBuilder.DropCheckConstraint(
                name: "ck_transactions_total_amount",
                table: "transactions");

            migrationBuilder.DropCheckConstraint(
                name: "ck_transaction_debt_settlements_amount_applied",
                table: "transaction_debt_settlements");

            migrationBuilder.DropCheckConstraint(
                name: "ck_transaction_category_splits_allocated_amount",
                table: "transaction_category_splits");

            migrationBuilder.DropCheckConstraint(
                name: "ck_simulation_scenarios_simulated_months",
                table: "simulation_scenarios");

            migrationBuilder.DropCheckConstraint(
                name: "ck_simulation_scenarios_target_amount",
                table: "simulation_scenarios");

            migrationBuilder.DropCheckConstraint(
                name: "ck_simulation_category_cuts_suggested_cut_amount",
                table: "simulation_category_cuts");

            migrationBuilder.DropCheckConstraint(
                name: "ck_savings_goals_total_target_cost",
                table: "savings_goals");

            migrationBuilder.DropCheckConstraint(
                name: "ck_savings_goal_milestones_target_amount",
                table: "savings_goal_milestones");

            migrationBuilder.DropIndex(
                name: "ix_realtime_notifications_user_id_created_at",
                table: "realtime_notifications");

            migrationBuilder.DropCheckConstraint(
                name: "ck_period_income_sources_expected_amount",
                table: "period_income_sources");

            migrationBuilder.DropCheckConstraint(
                name: "ck_period_income_sources_expected_day",
                table: "period_income_sources");

            migrationBuilder.DropCheckConstraint(
                name: "ck_monthly_periods_month",
                table: "monthly_periods");

            migrationBuilder.DropIndex(
                name: "ix_mobile_notification_logs_user_device_id",
                table: "mobile_notification_logs");

            migrationBuilder.DropIndex(
                name: "ix_mobile_notification_logs_user_device_id_client_event_id",
                table: "mobile_notification_logs");

            migrationBuilder.DropCheckConstraint(
                name: "ck_debts_interest_rate_monthly",
                table: "debts");

            migrationBuilder.DropCheckConstraint(
                name: "ck_debts_principal_amount",
                table: "debts");

            migrationBuilder.DropIndex(
                name: "ix_debt_installments_due_date",
                table: "debt_installments");

            migrationBuilder.DropCheckConstraint(
                name: "ck_debt_installments_installment_number",
                table: "debt_installments");

            migrationBuilder.DropCheckConstraint(
                name: "ck_debt_installments_interest_portion",
                table: "debt_installments");

            migrationBuilder.DropCheckConstraint(
                name: "ck_debt_installments_principal_portion",
                table: "debt_installments");

            migrationBuilder.DropCheckConstraint(
                name: "ck_credit_card_profiles_billing_cutoff_day",
                table: "credit_card_profiles");

            migrationBuilder.DropCheckConstraint(
                name: "ck_credit_card_profiles_credit_limit",
                table: "credit_card_profiles");

            migrationBuilder.DropCheckConstraint(
                name: "ck_credit_card_profiles_payment_due_day",
                table: "credit_card_profiles");

            migrationBuilder.DropCheckConstraint(
                name: "ck_category_groups_suggested_income_percentage",
                table: "category_groups");

            migrationBuilder.DropCheckConstraint(
                name: "ck_category_budgets_alert_threshold_percent",
                table: "category_budgets");

            migrationBuilder.DropCheckConstraint(
                name: "ck_category_budgets_initial_assigned_limit",
                table: "category_budgets");

            migrationBuilder.DropCheckConstraint(
                name: "ck_budget_reallocations_different_budgets",
                table: "budget_reallocations");

            migrationBuilder.DropCheckConstraint(
                name: "ck_budget_reallocations_moved_amount",
                table: "budget_reallocations");

            migrationBuilder.DropCheckConstraint(
                name: "ck_activity_time_logs_actual_minutes",
                table: "activity_time_logs");

            migrationBuilder.DropIndex(
                name: "ix_activity_schedules_week_monday_date_day_of_week_list_sort_o",
                table: "activity_schedules");

            migrationBuilder.DropCheckConstraint(
                name: "ck_activity_schedules_day_of_week",
                table: "activity_schedules");

            migrationBuilder.DropCheckConstraint(
                name: "ck_activity_financial_commitments_reserved_amount",
                table: "activity_financial_commitments");

            migrationBuilder.DropCheckConstraint(
                name: "ck_activities_cognitive_load_level",
                table: "activities");

            migrationBuilder.DropCheckConstraint(
                name: "ck_activities_estimated_duration_minutes",
                table: "activities");

            migrationBuilder.DropColumn(
                name: "client_event_id",
                table: "mobile_notification_logs");

            migrationBuilder.CreateIndex(
                name: "ix_transactions_monthly_period_id",
                table: "transactions",
                column: "monthly_period_id");

            migrationBuilder.CreateIndex(
                name: "ix_realtime_notifications_user_id",
                table: "realtime_notifications",
                column: "user_id");

            migrationBuilder.CreateIndex(
                name: "ix_mobile_notification_logs_user_device_id",
                table: "mobile_notification_logs",
                column: "user_device_id");
        }
    }
}
