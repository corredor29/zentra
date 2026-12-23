using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Infrastructure.Persistence.Migrations
{
    /// <inheritdoc />
    public partial class InitialCreate : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "account_types",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    code = table.Column<string>(type: "character varying(30)", maxLength: 30, nullable: false),
                    name = table.Column<string>(type: "character varying(60)", maxLength: 60, nullable: false),
                    allows_negative_balance = table.Column<bool>(type: "boolean", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_account_types", x => x.id);
                });

            migrationBuilder.CreateTable(
                name: "category_groups",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    name = table.Column<string>(type: "character varying(60)", maxLength: 60, nullable: false),
                    suggested_income_percentage = table.Column<decimal>(type: "numeric(5,2)", precision: 5, scale: 2, nullable: false),
                    is_cuttable_in_simulator = table.Column<bool>(type: "boolean", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_category_groups", x => x.id);
                });

            migrationBuilder.CreateTable(
                name: "debt_types",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    code = table.Column<string>(type: "character varying(30)", maxLength: 30, nullable: false),
                    name = table.Column<string>(type: "character varying(60)", maxLength: 60, nullable: false),
                    requires_amortization_schedule = table.Column<bool>(type: "boolean", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_debt_types", x => x.id);
                });

            migrationBuilder.CreateTable(
                name: "financial_institutions",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    name = table.Column<string>(type: "character varying(80)", maxLength: 80, nullable: false),
                    android_package_name = table.Column<string>(type: "character varying(120)", maxLength: 120, nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_financial_institutions", x => x.id);
                });

            migrationBuilder.CreateTable(
                name: "users",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    email = table.Column<string>(type: "character varying(150)", maxLength: 150, nullable: false),
                    password_hash = table.Column<string>(type: "character varying(255)", maxLength: 255, nullable: false),
                    full_name = table.Column<string>(type: "character varying(120)", maxLength: 120, nullable: false),
                    preferred_currency = table.Column<string>(type: "character varying(3)", maxLength: 3, nullable: false),
                    timezone_id = table.Column<string>(type: "character varying(60)", maxLength: 60, nullable: false),
                    is_active = table.Column<bool>(type: "boolean", nullable: false),
                    created_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_users", x => x.id);
                });

            migrationBuilder.CreateTable(
                name: "notification_parser_rules",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    institution_id = table.Column<Guid>(type: "uuid", nullable: false),
                    rule_name = table.Column<string>(type: "character varying(80)", maxLength: 80, nullable: false),
                    regex_amount_pattern = table.Column<string>(type: "character varying(255)", maxLength: 255, nullable: false),
                    regex_merchant_pattern = table.Column<string>(type: "character varying(255)", maxLength: 255, nullable: false),
                    is_active = table.Column<bool>(type: "boolean", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_notification_parser_rules", x => x.id);
                    table.ForeignKey(
                        name: "fk_notification_parser_rules_financial_institutions_institutio",
                        column: x => x.institution_id,
                        principalTable: "financial_institutions",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "activities",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    user_id = table.Column<Guid>(type: "uuid", nullable: false),
                    title = table.Column<string>(type: "character varying(150)", maxLength: 150, nullable: false),
                    detailed_notes = table.Column<string>(type: "character varying(2000)", maxLength: 2000, nullable: false),
                    estimated_duration_minutes = table.Column<int>(type: "integer", nullable: false),
                    cognitive_load_level = table.Column<int>(type: "integer", nullable: false),
                    is_completed = table.Column<bool>(type: "boolean", nullable: false),
                    created_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false),
                    completed_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_activities", x => x.id);
                    table.ForeignKey(
                        name: "fk_activities_users_user_id",
                        column: x => x.user_id,
                        principalTable: "users",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "activity_tags",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    user_id = table.Column<Guid>(type: "uuid", nullable: false),
                    name = table.Column<string>(type: "character varying(40)", maxLength: 40, nullable: false),
                    color_hex = table.Column<string>(type: "character varying(7)", maxLength: 7, nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_activity_tags", x => x.id);
                    table.ForeignKey(
                        name: "fk_activity_tags_users_user_id",
                        column: x => x.user_id,
                        principalTable: "users",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "categories",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    user_id = table.Column<Guid>(type: "uuid", nullable: false),
                    category_group_id = table.Column<Guid>(type: "uuid", nullable: false),
                    name = table.Column<string>(type: "character varying(80)", maxLength: 80, nullable: false),
                    color_hex = table.Column<string>(type: "character varying(7)", maxLength: 7, nullable: false),
                    icon_name = table.Column<string>(type: "character varying(50)", maxLength: 50, nullable: false),
                    is_active = table.Column<bool>(type: "boolean", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_categories", x => x.id);
                    table.ForeignKey(
                        name: "fk_categories_category_groups_category_group_id",
                        column: x => x.category_group_id,
                        principalTable: "category_groups",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "fk_categories_users_user_id",
                        column: x => x.user_id,
                        principalTable: "users",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "debts",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    user_id = table.Column<Guid>(type: "uuid", nullable: false),
                    debt_type_id = table.Column<Guid>(type: "uuid", nullable: false),
                    creditor_name = table.Column<string>(type: "character varying(120)", maxLength: 120, nullable: false),
                    principal_amount = table.Column<decimal>(type: "numeric(18,2)", precision: 18, scale: 2, nullable: false),
                    interest_rate_monthly = table.Column<decimal>(type: "numeric(5,2)", precision: 5, scale: 2, nullable: false),
                    is_settled = table.Column<bool>(type: "boolean", nullable: false),
                    created_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_debts", x => x.id);
                    table.ForeignKey(
                        name: "fk_debts_debt_types_debt_type_id",
                        column: x => x.debt_type_id,
                        principalTable: "debt_types",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "fk_debts_users_user_id",
                        column: x => x.user_id,
                        principalTable: "users",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "financial_accounts",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    user_id = table.Column<Guid>(type: "uuid", nullable: false),
                    account_type_id = table.Column<Guid>(type: "uuid", nullable: false),
                    institution_id = table.Column<Guid>(type: "uuid", nullable: false),
                    name = table.Column<string>(type: "character varying(80)", maxLength: 80, nullable: false),
                    initial_balance = table.Column<decimal>(type: "numeric(18,2)", precision: 18, scale: 2, nullable: false),
                    is_active = table.Column<bool>(type: "boolean", nullable: false),
                    created_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_financial_accounts", x => x.id);
                    table.ForeignKey(
                        name: "fk_financial_accounts_account_types_account_type_id",
                        column: x => x.account_type_id,
                        principalTable: "account_types",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "fk_financial_accounts_financial_institutions_institution_id",
                        column: x => x.institution_id,
                        principalTable: "financial_institutions",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "fk_financial_accounts_users_user_id",
                        column: x => x.user_id,
                        principalTable: "users",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "merchants",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    user_id = table.Column<Guid>(type: "uuid", nullable: false),
                    name = table.Column<string>(type: "character varying(120)", maxLength: 120, nullable: false),
                    default_category_id = table.Column<Guid>(type: "uuid", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_merchants", x => x.id);
                    table.ForeignKey(
                        name: "fk_merchants_users_user_id",
                        column: x => x.user_id,
                        principalTable: "users",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "monthly_periods",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    user_id = table.Column<Guid>(type: "uuid", nullable: false),
                    year = table.Column<int>(type: "integer", nullable: false),
                    month = table.Column<int>(type: "integer", nullable: false),
                    daily_max_work_minutes = table.Column<int>(type: "integer", nullable: false),
                    is_closed = table.Column<bool>(type: "boolean", nullable: false),
                    created_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_monthly_periods", x => x.id);
                    table.ForeignKey(
                        name: "fk_monthly_periods_users_user_id",
                        column: x => x.user_id,
                        principalTable: "users",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "realtime_notifications",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    user_id = table.Column<Guid>(type: "uuid", nullable: false),
                    event_type = table.Column<string>(type: "character varying(60)", maxLength: 60, nullable: false),
                    title = table.Column<string>(type: "character varying(120)", maxLength: 120, nullable: false),
                    message = table.Column<string>(type: "character varying(500)", maxLength: 500, nullable: false),
                    reference_entity_id = table.Column<Guid>(type: "uuid", nullable: true),
                    is_delivered_via_signalr = table.Column<bool>(type: "boolean", nullable: false),
                    is_read = table.Column<bool>(type: "boolean", nullable: false),
                    created_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false),
                    read_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_realtime_notifications", x => x.id);
                    table.ForeignKey(
                        name: "fk_realtime_notifications_users_user_id",
                        column: x => x.user_id,
                        principalTable: "users",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "user_devices",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    user_id = table.Column<Guid>(type: "uuid", nullable: false),
                    device_name = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: false),
                    device_platform = table.Column<string>(type: "character varying(30)", maxLength: 30, nullable: false),
                    device_identifier = table.Column<string>(type: "character varying(150)", maxLength: 150, nullable: false),
                    webhook_secret_hash = table.Column<string>(type: "character varying(255)", maxLength: 255, nullable: true),
                    is_authorized = table.Column<bool>(type: "boolean", nullable: false),
                    last_active_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_user_devices", x => x.id);
                    table.ForeignKey(
                        name: "fk_user_devices_users_user_id",
                        column: x => x.user_id,
                        principalTable: "users",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "activity_schedules",
                columns: table => new
                {
                    activity_id = table.Column<Guid>(type: "uuid", nullable: false),
                    week_monday_date = table.Column<DateOnly>(type: "date", nullable: false),
                    day_of_week = table.Column<int>(type: "integer", nullable: false),
                    list_sort_order = table.Column<int>(type: "integer", nullable: false),
                    specific_start_time = table.Column<TimeOnly>(type: "time without time zone", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_activity_schedules", x => x.activity_id);
                    table.ForeignKey(
                        name: "fk_activity_schedules_activities_activity_id",
                        column: x => x.activity_id,
                        principalTable: "activities",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "activity_subtasks",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    activity_id = table.Column<Guid>(type: "uuid", nullable: false),
                    step_order = table.Column<int>(type: "integer", nullable: false),
                    description = table.Column<string>(type: "character varying(200)", maxLength: 200, nullable: false),
                    is_done = table.Column<bool>(type: "boolean", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_activity_subtasks", x => x.id);
                    table.ForeignKey(
                        name: "fk_activity_subtasks_activities_activity_id",
                        column: x => x.activity_id,
                        principalTable: "activities",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "activity_time_logs",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    activity_id = table.Column<Guid>(type: "uuid", nullable: false),
                    started_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false),
                    ended_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false),
                    actual_minutes = table.Column<int>(type: "integer", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_activity_time_logs", x => x.id);
                    table.ForeignKey(
                        name: "fk_activity_time_logs_activities_activity_id",
                        column: x => x.activity_id,
                        principalTable: "activities",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "activity_tag_assignments",
                columns: table => new
                {
                    activity_id = table.Column<Guid>(type: "uuid", nullable: false),
                    tag_id = table.Column<Guid>(type: "uuid", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_activity_tag_assignments", x => new { x.activity_id, x.tag_id });
                    table.ForeignKey(
                        name: "fk_activity_tag_assignments_activities_activity_id",
                        column: x => x.activity_id,
                        principalTable: "activities",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "fk_activity_tag_assignments_activity_tags_tag_id",
                        column: x => x.tag_id,
                        principalTable: "activity_tags",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "debt_installments",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    debt_id = table.Column<Guid>(type: "uuid", nullable: false),
                    installment_number = table.Column<int>(type: "integer", nullable: false),
                    due_date = table.Column<DateOnly>(type: "date", nullable: false),
                    principal_portion = table.Column<decimal>(type: "numeric(18,2)", precision: 18, scale: 2, nullable: false),
                    interest_portion = table.Column<decimal>(type: "numeric(18,2)", precision: 18, scale: 2, nullable: false),
                    is_paid = table.Column<bool>(type: "boolean", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_debt_installments", x => x.id);
                    table.ForeignKey(
                        name: "fk_debt_installments_debts_debt_id",
                        column: x => x.debt_id,
                        principalTable: "debts",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "credit_card_profiles",
                columns: table => new
                {
                    debt_id = table.Column<Guid>(type: "uuid", nullable: false),
                    financial_account_id = table.Column<Guid>(type: "uuid", nullable: false),
                    credit_limit = table.Column<decimal>(type: "numeric(18,2)", precision: 18, scale: 2, nullable: false),
                    billing_cutoff_day = table.Column<int>(type: "integer", nullable: false),
                    payment_due_day = table.Column<int>(type: "integer", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_credit_card_profiles", x => x.debt_id);
                    table.ForeignKey(
                        name: "fk_credit_card_profiles_debts_debt_id",
                        column: x => x.debt_id,
                        principalTable: "debts",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "fk_credit_card_profiles_financial_accounts_financial_account_id",
                        column: x => x.financial_account_id,
                        principalTable: "financial_accounts",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateTable(
                name: "savings_goals",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    user_id = table.Column<Guid>(type: "uuid", nullable: false),
                    holding_account_id = table.Column<Guid>(type: "uuid", nullable: false),
                    item_name = table.Column<string>(type: "character varying(150)", maxLength: 150, nullable: false),
                    total_target_cost = table.Column<decimal>(type: "numeric(18,2)", precision: 18, scale: 2, nullable: false),
                    desired_purchase_date = table.Column<DateOnly>(type: "date", nullable: false),
                    priority_order = table.Column<int>(type: "integer", nullable: false),
                    is_achieved = table.Column<bool>(type: "boolean", nullable: false),
                    created_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_savings_goals", x => x.id);
                    table.ForeignKey(
                        name: "fk_savings_goals_financial_accounts_holding_account_id",
                        column: x => x.holding_account_id,
                        principalTable: "financial_accounts",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "fk_savings_goals_users_user_id",
                        column: x => x.user_id,
                        principalTable: "users",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "category_budgets",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    monthly_period_id = table.Column<Guid>(type: "uuid", nullable: false),
                    category_id = table.Column<Guid>(type: "uuid", nullable: false),
                    initial_assigned_limit = table.Column<decimal>(type: "numeric(18,2)", precision: 18, scale: 2, nullable: false),
                    alert_threshold_percent = table.Column<int>(type: "integer", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_category_budgets", x => x.id);
                    table.ForeignKey(
                        name: "fk_category_budgets_categories_category_id",
                        column: x => x.category_id,
                        principalTable: "categories",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "fk_category_budgets_monthly_periods_monthly_period_id",
                        column: x => x.monthly_period_id,
                        principalTable: "monthly_periods",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "daily_spending_snapshots",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    monthly_period_id = table.Column<Guid>(type: "uuid", nullable: false),
                    snapshot_date = table.Column<DateOnly>(type: "date", nullable: false),
                    calculated_daily_limit = table.Column<decimal>(type: "numeric(18,2)", precision: 18, scale: 2, nullable: false),
                    actual_spent_that_day = table.Column<decimal>(type: "numeric(18,2)", precision: 18, scale: 2, nullable: false),
                    committed_in_planner = table.Column<decimal>(type: "numeric(18,2)", precision: 18, scale: 2, nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_daily_spending_snapshots", x => x.id);
                    table.ForeignKey(
                        name: "fk_daily_spending_snapshots_monthly_periods_monthly_period_id",
                        column: x => x.monthly_period_id,
                        principalTable: "monthly_periods",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "period_income_sources",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    monthly_period_id = table.Column<Guid>(type: "uuid", nullable: false),
                    target_account_id = table.Column<Guid>(type: "uuid", nullable: false),
                    source_name = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: false),
                    expected_amount = table.Column<decimal>(type: "numeric(18,2)", precision: 18, scale: 2, nullable: false),
                    expected_day = table.Column<int>(type: "integer", nullable: false),
                    is_confirmed = table.Column<bool>(type: "boolean", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_period_income_sources", x => x.id);
                    table.ForeignKey(
                        name: "fk_period_income_sources_financial_accounts_target_account_id",
                        column: x => x.target_account_id,
                        principalTable: "financial_accounts",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "fk_period_income_sources_monthly_periods_monthly_period_id",
                        column: x => x.monthly_period_id,
                        principalTable: "monthly_periods",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "simulation_scenarios",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    monthly_period_id = table.Column<Guid>(type: "uuid", nullable: false),
                    title = table.Column<string>(type: "character varying(120)", maxLength: 120, nullable: false),
                    target_amount = table.Column<decimal>(type: "numeric(18,2)", precision: 18, scale: 2, nullable: false),
                    simulated_months = table.Column<int>(type: "integer", nullable: false),
                    required_monthly_saving = table.Column<decimal>(type: "numeric(18,2)", precision: 18, scale: 2, nullable: false),
                    is_viable_without_cuts = table.Column<bool>(type: "boolean", nullable: false),
                    created_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_simulation_scenarios", x => x.id);
                    table.ForeignKey(
                        name: "fk_simulation_scenarios_monthly_periods_monthly_period_id",
                        column: x => x.monthly_period_id,
                        principalTable: "monthly_periods",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "transactions",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    monthly_period_id = table.Column<Guid>(type: "uuid", nullable: false),
                    financial_account_id = table.Column<Guid>(type: "uuid", nullable: false),
                    merchant_id = table.Column<Guid>(type: "uuid", nullable: true),
                    description = table.Column<string>(type: "character varying(200)", maxLength: 200, nullable: false),
                    total_amount = table.Column<decimal>(type: "numeric(18,2)", precision: 18, scale: 2, nullable: false),
                    is_inflow = table.Column<bool>(type: "boolean", nullable: false),
                    occurred_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_transactions", x => x.id);
                    table.ForeignKey(
                        name: "fk_transactions_financial_accounts_financial_account_id",
                        column: x => x.financial_account_id,
                        principalTable: "financial_accounts",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "fk_transactions_merchants_merchant_id",
                        column: x => x.merchant_id,
                        principalTable: "merchants",
                        principalColumn: "id",
                        onDelete: ReferentialAction.SetNull);
                    table.ForeignKey(
                        name: "fk_transactions_monthly_periods_monthly_period_id",
                        column: x => x.monthly_period_id,
                        principalTable: "monthly_periods",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "signalr_connections",
                columns: table => new
                {
                    connection_id = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: false),
                    user_id = table.Column<Guid>(type: "uuid", nullable: false),
                    user_device_id = table.Column<Guid>(type: "uuid", nullable: true),
                    connected_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_signalr_connections", x => x.connection_id);
                    table.ForeignKey(
                        name: "fk_signalr_connections_user_devices_user_device_id",
                        column: x => x.user_device_id,
                        principalTable: "user_devices",
                        principalColumn: "id",
                        onDelete: ReferentialAction.SetNull);
                    table.ForeignKey(
                        name: "fk_signalr_connections_users_user_id",
                        column: x => x.user_id,
                        principalTable: "users",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "user_refresh_tokens",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    user_id = table.Column<Guid>(type: "uuid", nullable: false),
                    user_device_id = table.Column<Guid>(type: "uuid", nullable: false),
                    token_hash = table.Column<string>(type: "character varying(128)", maxLength: 128, nullable: false),
                    jwt_id = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: false),
                    expires_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false),
                    is_revoked = table.Column<bool>(type: "boolean", nullable: false),
                    replaced_by_token_hash = table.Column<string>(type: "character varying(128)", maxLength: 128, nullable: true),
                    created_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_user_refresh_tokens", x => x.id);
                    table.ForeignKey(
                        name: "fk_user_refresh_tokens_user_devices_user_device_id",
                        column: x => x.user_device_id,
                        principalTable: "user_devices",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "fk_user_refresh_tokens_users_user_id",
                        column: x => x.user_id,
                        principalTable: "users",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "savings_goal_milestones",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    savings_goal_id = table.Column<Guid>(type: "uuid", nullable: false),
                    milestone_name = table.Column<string>(type: "character varying(80)", maxLength: 80, nullable: false),
                    target_amount = table.Column<decimal>(type: "numeric(18,2)", precision: 18, scale: 2, nullable: false),
                    reached_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_savings_goal_milestones", x => x.id);
                    table.ForeignKey(
                        name: "fk_savings_goal_milestones_savings_goals_savings_goal_id",
                        column: x => x.savings_goal_id,
                        principalTable: "savings_goals",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "budget_reallocations",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    from_category_budget_id = table.Column<Guid>(type: "uuid", nullable: false),
                    to_category_budget_id = table.Column<Guid>(type: "uuid", nullable: false),
                    moved_amount = table.Column<decimal>(type: "numeric(18,2)", precision: 18, scale: 2, nullable: false),
                    reason = table.Column<string>(type: "character varying(150)", maxLength: 150, nullable: false),
                    reallocated_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_budget_reallocations", x => x.id);
                    table.ForeignKey(
                        name: "fk_budget_reallocations_category_budgets_from_category_budget_",
                        column: x => x.from_category_budget_id,
                        principalTable: "category_budgets",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "fk_budget_reallocations_category_budgets_to_category_budget_id",
                        column: x => x.to_category_budget_id,
                        principalTable: "category_budgets",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateTable(
                name: "simulation_category_cuts",
                columns: table => new
                {
                    scenario_id = table.Column<Guid>(type: "uuid", nullable: false),
                    category_budget_id = table.Column<Guid>(type: "uuid", nullable: false),
                    suggested_cut_amount = table.Column<decimal>(type: "numeric(18,2)", precision: 18, scale: 2, nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_simulation_category_cuts", x => new { x.scenario_id, x.category_budget_id });
                    table.ForeignKey(
                        name: "fk_simulation_category_cuts_category_budgets_category_budget_id",
                        column: x => x.category_budget_id,
                        principalTable: "category_budgets",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "fk_simulation_category_cuts_simulation_scenarios_scenario_id",
                        column: x => x.scenario_id,
                        principalTable: "simulation_scenarios",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "simulation_parameter_items",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    scenario_id = table.Column<Guid>(type: "uuid", nullable: false),
                    parameter_key = table.Column<string>(type: "character varying(60)", maxLength: 60, nullable: false),
                    parameter_numeric_value = table.Column<decimal>(type: "numeric(18,2)", precision: 18, scale: 2, nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_simulation_parameter_items", x => x.id);
                    table.ForeignKey(
                        name: "fk_simulation_parameter_items_simulation_scenarios_scenario_id",
                        column: x => x.scenario_id,
                        principalTable: "simulation_scenarios",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "activity_financial_commitments",
                columns: table => new
                {
                    activity_id = table.Column<Guid>(type: "uuid", nullable: false),
                    budget_category_id = table.Column<Guid>(type: "uuid", nullable: false),
                    reserved_amount = table.Column<decimal>(type: "numeric(18,2)", precision: 18, scale: 2, nullable: false),
                    linked_debt_installment_id = table.Column<Guid>(type: "uuid", nullable: true),
                    executed_transaction_id = table.Column<Guid>(type: "uuid", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_activity_financial_commitments", x => x.activity_id);
                    table.ForeignKey(
                        name: "fk_activity_financial_commitments_activities_activity_id",
                        column: x => x.activity_id,
                        principalTable: "activities",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "fk_activity_financial_commitments_categories_budget_category_id",
                        column: x => x.budget_category_id,
                        principalTable: "categories",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "fk_activity_financial_commitments_debt_installments_linked_deb",
                        column: x => x.linked_debt_installment_id,
                        principalTable: "debt_installments",
                        principalColumn: "id",
                        onDelete: ReferentialAction.SetNull);
                    table.ForeignKey(
                        name: "fk_activity_financial_commitments_transactions_executed_transa",
                        column: x => x.executed_transaction_id,
                        principalTable: "transactions",
                        principalColumn: "id",
                        onDelete: ReferentialAction.SetNull);
                });

            migrationBuilder.CreateTable(
                name: "mobile_notification_logs",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    user_device_id = table.Column<Guid>(type: "uuid", nullable: false),
                    matched_rule_id = table.Column<Guid>(type: "uuid", nullable: true),
                    raw_notification_text = table.Column<string>(type: "character varying(1000)", maxLength: 1000, nullable: false),
                    extracted_amount = table.Column<decimal>(type: "numeric(18,2)", precision: 18, scale: 2, nullable: false),
                    extracted_merchant_name = table.Column<string>(type: "character varying(150)", maxLength: 150, nullable: false),
                    is_reconciled = table.Column<bool>(type: "boolean", nullable: false),
                    generated_transaction_id = table.Column<Guid>(type: "uuid", nullable: true),
                    captured_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_mobile_notification_logs", x => x.id);
                    table.ForeignKey(
                        name: "fk_mobile_notification_logs_notification_parser_rules_matched_",
                        column: x => x.matched_rule_id,
                        principalTable: "notification_parser_rules",
                        principalColumn: "id",
                        onDelete: ReferentialAction.SetNull);
                    table.ForeignKey(
                        name: "fk_mobile_notification_logs_transactions_generated_transaction",
                        column: x => x.generated_transaction_id,
                        principalTable: "transactions",
                        principalColumn: "id",
                        onDelete: ReferentialAction.SetNull);
                    table.ForeignKey(
                        name: "fk_mobile_notification_logs_user_devices_user_device_id",
                        column: x => x.user_device_id,
                        principalTable: "user_devices",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "transaction_category_splits",
                columns: table => new
                {
                    transaction_id = table.Column<Guid>(type: "uuid", nullable: false),
                    category_id = table.Column<Guid>(type: "uuid", nullable: false),
                    allocated_amount = table.Column<decimal>(type: "numeric(18,2)", precision: 18, scale: 2, nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_transaction_category_splits", x => new { x.transaction_id, x.category_id });
                    table.ForeignKey(
                        name: "fk_transaction_category_splits_categories_category_id",
                        column: x => x.category_id,
                        principalTable: "categories",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "fk_transaction_category_splits_transactions_transaction_id",
                        column: x => x.transaction_id,
                        principalTable: "transactions",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "transaction_debt_settlements",
                columns: table => new
                {
                    transaction_id = table.Column<Guid>(type: "uuid", nullable: false),
                    debt_installment_id = table.Column<Guid>(type: "uuid", nullable: false),
                    amount_applied = table.Column<decimal>(type: "numeric(18,2)", precision: 18, scale: 2, nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_transaction_debt_settlements", x => new { x.transaction_id, x.debt_installment_id });
                    table.ForeignKey(
                        name: "fk_transaction_debt_settlements_debt_installments_debt_install",
                        column: x => x.debt_installment_id,
                        principalTable: "debt_installments",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "fk_transaction_debt_settlements_transactions_transaction_id",
                        column: x => x.transaction_id,
                        principalTable: "transactions",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "transaction_goal_deposits",
                columns: table => new
                {
                    transaction_id = table.Column<Guid>(type: "uuid", nullable: false),
                    savings_goal_id = table.Column<Guid>(type: "uuid", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_transaction_goal_deposits", x => x.transaction_id);
                    table.ForeignKey(
                        name: "fk_transaction_goal_deposits_savings_goals_savings_goal_id",
                        column: x => x.savings_goal_id,
                        principalTable: "savings_goals",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "fk_transaction_goal_deposits_transactions_transaction_id",
                        column: x => x.transaction_id,
                        principalTable: "transactions",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateIndex(
                name: "ix_account_types_code",
                table: "account_types",
                column: "code",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "ix_activities_user_id",
                table: "activities",
                column: "user_id");

            migrationBuilder.CreateIndex(
                name: "ix_activity_financial_commitments_budget_category_id",
                table: "activity_financial_commitments",
                column: "budget_category_id");

            migrationBuilder.CreateIndex(
                name: "ix_activity_financial_commitments_executed_transaction_id",
                table: "activity_financial_commitments",
                column: "executed_transaction_id");

            migrationBuilder.CreateIndex(
                name: "ix_activity_financial_commitments_linked_debt_installment_id",
                table: "activity_financial_commitments",
                column: "linked_debt_installment_id");

            migrationBuilder.CreateIndex(
                name: "ix_activity_subtasks_activity_id",
                table: "activity_subtasks",
                column: "activity_id");

            migrationBuilder.CreateIndex(
                name: "ix_activity_tag_assignments_tag_id",
                table: "activity_tag_assignments",
                column: "tag_id");

            migrationBuilder.CreateIndex(
                name: "ix_activity_tags_user_id_name",
                table: "activity_tags",
                columns: new[] { "user_id", "name" },
                unique: true);

            migrationBuilder.CreateIndex(
                name: "ix_activity_time_logs_activity_id",
                table: "activity_time_logs",
                column: "activity_id");

            migrationBuilder.CreateIndex(
                name: "ix_budget_reallocations_from_category_budget_id",
                table: "budget_reallocations",
                column: "from_category_budget_id");

            migrationBuilder.CreateIndex(
                name: "ix_budget_reallocations_to_category_budget_id",
                table: "budget_reallocations",
                column: "to_category_budget_id");

            migrationBuilder.CreateIndex(
                name: "ix_categories_category_group_id",
                table: "categories",
                column: "category_group_id");

            migrationBuilder.CreateIndex(
                name: "ix_categories_user_id_name",
                table: "categories",
                columns: new[] { "user_id", "name" },
                unique: true);

            migrationBuilder.CreateIndex(
                name: "ix_category_budgets_category_id",
                table: "category_budgets",
                column: "category_id");

            migrationBuilder.CreateIndex(
                name: "ix_category_budgets_monthly_period_id_category_id",
                table: "category_budgets",
                columns: new[] { "monthly_period_id", "category_id" },
                unique: true);

            migrationBuilder.CreateIndex(
                name: "ix_credit_card_profiles_financial_account_id",
                table: "credit_card_profiles",
                column: "financial_account_id");

            migrationBuilder.CreateIndex(
                name: "ix_daily_spending_snapshots_monthly_period_id_snapshot_date",
                table: "daily_spending_snapshots",
                columns: new[] { "monthly_period_id", "snapshot_date" },
                unique: true);

            migrationBuilder.CreateIndex(
                name: "ix_debt_installments_debt_id_installment_number",
                table: "debt_installments",
                columns: new[] { "debt_id", "installment_number" },
                unique: true);

            migrationBuilder.CreateIndex(
                name: "ix_debt_types_code",
                table: "debt_types",
                column: "code",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "ix_debts_debt_type_id",
                table: "debts",
                column: "debt_type_id");

            migrationBuilder.CreateIndex(
                name: "ix_debts_user_id",
                table: "debts",
                column: "user_id");

            migrationBuilder.CreateIndex(
                name: "ix_financial_accounts_account_type_id",
                table: "financial_accounts",
                column: "account_type_id");

            migrationBuilder.CreateIndex(
                name: "ix_financial_accounts_institution_id",
                table: "financial_accounts",
                column: "institution_id");

            migrationBuilder.CreateIndex(
                name: "ix_financial_accounts_user_id_name",
                table: "financial_accounts",
                columns: new[] { "user_id", "name" },
                unique: true);

            migrationBuilder.CreateIndex(
                name: "ix_merchants_user_id_name",
                table: "merchants",
                columns: new[] { "user_id", "name" },
                unique: true);

            migrationBuilder.CreateIndex(
                name: "ix_mobile_notification_logs_generated_transaction_id",
                table: "mobile_notification_logs",
                column: "generated_transaction_id");

            migrationBuilder.CreateIndex(
                name: "ix_mobile_notification_logs_matched_rule_id",
                table: "mobile_notification_logs",
                column: "matched_rule_id");

            migrationBuilder.CreateIndex(
                name: "ix_mobile_notification_logs_user_device_id",
                table: "mobile_notification_logs",
                column: "user_device_id");

            migrationBuilder.CreateIndex(
                name: "ix_monthly_periods_user_id_year_month",
                table: "monthly_periods",
                columns: new[] { "user_id", "year", "month" },
                unique: true);

            migrationBuilder.CreateIndex(
                name: "ix_notification_parser_rules_institution_id",
                table: "notification_parser_rules",
                column: "institution_id");

            migrationBuilder.CreateIndex(
                name: "ix_period_income_sources_monthly_period_id",
                table: "period_income_sources",
                column: "monthly_period_id");

            migrationBuilder.CreateIndex(
                name: "ix_period_income_sources_target_account_id",
                table: "period_income_sources",
                column: "target_account_id");

            migrationBuilder.CreateIndex(
                name: "ix_realtime_notifications_user_id",
                table: "realtime_notifications",
                column: "user_id");

            migrationBuilder.CreateIndex(
                name: "ix_savings_goal_milestones_savings_goal_id",
                table: "savings_goal_milestones",
                column: "savings_goal_id");

            migrationBuilder.CreateIndex(
                name: "ix_savings_goals_holding_account_id",
                table: "savings_goals",
                column: "holding_account_id");

            migrationBuilder.CreateIndex(
                name: "ix_savings_goals_user_id",
                table: "savings_goals",
                column: "user_id");

            migrationBuilder.CreateIndex(
                name: "ix_signalr_connections_user_device_id",
                table: "signalr_connections",
                column: "user_device_id");

            migrationBuilder.CreateIndex(
                name: "ix_signalr_connections_user_id",
                table: "signalr_connections",
                column: "user_id");

            migrationBuilder.CreateIndex(
                name: "ix_simulation_category_cuts_category_budget_id",
                table: "simulation_category_cuts",
                column: "category_budget_id");

            migrationBuilder.CreateIndex(
                name: "ix_simulation_parameter_items_scenario_id_parameter_key",
                table: "simulation_parameter_items",
                columns: new[] { "scenario_id", "parameter_key" },
                unique: true);

            migrationBuilder.CreateIndex(
                name: "ix_simulation_scenarios_monthly_period_id",
                table: "simulation_scenarios",
                column: "monthly_period_id");

            migrationBuilder.CreateIndex(
                name: "ix_transaction_category_splits_category_id",
                table: "transaction_category_splits",
                column: "category_id");

            migrationBuilder.CreateIndex(
                name: "ix_transaction_debt_settlements_debt_installment_id",
                table: "transaction_debt_settlements",
                column: "debt_installment_id");

            migrationBuilder.CreateIndex(
                name: "ix_transaction_goal_deposits_savings_goal_id",
                table: "transaction_goal_deposits",
                column: "savings_goal_id");

            migrationBuilder.CreateIndex(
                name: "ix_transactions_financial_account_id",
                table: "transactions",
                column: "financial_account_id");

            migrationBuilder.CreateIndex(
                name: "ix_transactions_merchant_id",
                table: "transactions",
                column: "merchant_id");

            migrationBuilder.CreateIndex(
                name: "ix_transactions_monthly_period_id",
                table: "transactions",
                column: "monthly_period_id");

            migrationBuilder.CreateIndex(
                name: "ix_user_devices_user_id_device_identifier",
                table: "user_devices",
                columns: new[] { "user_id", "device_identifier" },
                unique: true);

            migrationBuilder.CreateIndex(
                name: "ix_user_refresh_tokens_token_hash",
                table: "user_refresh_tokens",
                column: "token_hash",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "ix_user_refresh_tokens_user_device_id",
                table: "user_refresh_tokens",
                column: "user_device_id");

            migrationBuilder.CreateIndex(
                name: "ix_user_refresh_tokens_user_id",
                table: "user_refresh_tokens",
                column: "user_id");

            migrationBuilder.CreateIndex(
                name: "ix_users_email",
                table: "users",
                column: "email",
                unique: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "activity_financial_commitments");

            migrationBuilder.DropTable(
                name: "activity_schedules");

            migrationBuilder.DropTable(
                name: "activity_subtasks");

            migrationBuilder.DropTable(
                name: "activity_tag_assignments");

            migrationBuilder.DropTable(
                name: "activity_time_logs");

            migrationBuilder.DropTable(
                name: "budget_reallocations");

            migrationBuilder.DropTable(
                name: "credit_card_profiles");

            migrationBuilder.DropTable(
                name: "daily_spending_snapshots");

            migrationBuilder.DropTable(
                name: "mobile_notification_logs");

            migrationBuilder.DropTable(
                name: "period_income_sources");

            migrationBuilder.DropTable(
                name: "realtime_notifications");

            migrationBuilder.DropTable(
                name: "savings_goal_milestones");

            migrationBuilder.DropTable(
                name: "signalr_connections");

            migrationBuilder.DropTable(
                name: "simulation_category_cuts");

            migrationBuilder.DropTable(
                name: "simulation_parameter_items");

            migrationBuilder.DropTable(
                name: "transaction_category_splits");

            migrationBuilder.DropTable(
                name: "transaction_debt_settlements");

            migrationBuilder.DropTable(
                name: "transaction_goal_deposits");

            migrationBuilder.DropTable(
                name: "user_refresh_tokens");

            migrationBuilder.DropTable(
                name: "activity_tags");

            migrationBuilder.DropTable(
                name: "activities");

            migrationBuilder.DropTable(
                name: "notification_parser_rules");

            migrationBuilder.DropTable(
                name: "category_budgets");

            migrationBuilder.DropTable(
                name: "simulation_scenarios");

            migrationBuilder.DropTable(
                name: "debt_installments");

            migrationBuilder.DropTable(
                name: "savings_goals");

            migrationBuilder.DropTable(
                name: "transactions");

            migrationBuilder.DropTable(
                name: "user_devices");

            migrationBuilder.DropTable(
                name: "categories");

            migrationBuilder.DropTable(
                name: "debts");

            migrationBuilder.DropTable(
                name: "financial_accounts");

            migrationBuilder.DropTable(
                name: "merchants");

            migrationBuilder.DropTable(
                name: "monthly_periods");

            migrationBuilder.DropTable(
                name: "category_groups");

            migrationBuilder.DropTable(
                name: "debt_types");

            migrationBuilder.DropTable(
                name: "account_types");

            migrationBuilder.DropTable(
                name: "financial_institutions");

            migrationBuilder.DropTable(
                name: "users");
        }
    }
}
