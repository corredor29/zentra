using Application.Contracts.Services.Budgets;
using Application.Contracts.Services.Catalogs;
using Application.Contracts.Services.DebtsAndGoals;
using Application.Contracts.Services.Identity;
using Application.Contracts.Services.Productivity;
using Application.Contracts.Services.Realtime;
using Application.Contracts.Services.Simulations;
using Application.Contracts.Services.Transactions;
using Application.Services.Budgets;
using Application.Services.Catalogs;
using Application.Services.DebtsAndGoals;
using Application.Services.Identity;
using Application.Services.Productivity;
using Application.Services.Realtime;
using Application.Services.Simulations;
using Application.Services.Transactions;
using Microsoft.Extensions.DependencyInjection;

namespace Application
{
    public static class DependencyInjection
    {
        public static IServiceCollection AddApplicationServices(this IServiceCollection services)
        {
            // Helpers de Seguridad (Identity)
            services.AddSingleton(TimeProvider.System);
            services.AddScoped<IUserClock, UserClock>();
            services.AddScoped<IPasswordHasher, PasswordHasher>();
            services.AddScoped<IJwtTokenGenerator, JwtTokenGenerator>();

            // Módulo 0: Identity (5 Services)
            services.AddScoped<IUserService, UserService>();
            services.AddScoped<IUserDeviceService, UserDeviceService>();
            services.AddScoped<IUserRefreshTokenService, UserRefreshTokenService>();
            services.AddScoped<ISignalrConnectionService, SignalrConnectionService>();
            services.AddScoped<IRealtimeNotificationService, RealtimeNotificationService>();
            services.AddScoped<IRealtimeEventPublisher, RealtimeEventPublisher>();

            // Módulo 1: Catalogs (5 Services)
            services.AddScoped<IAccountTypeService, AccountTypeService>();
            services.AddScoped<IFinancialInstitutionService, FinancialInstitutionService>();
            services.AddScoped<IFinancialAccountService, FinancialAccountService>();
            services.AddScoped<ICategoryGroupService, CategoryGroupService>();
            services.AddScoped<IMerchantService, MerchantService>();

            // Módulo 2: Budgets (6 Services)
            services.AddScoped<ICategoryService, CategoryService>();
            services.AddScoped<IMonthlyPeriodService, MonthlyPeriodService>();
            services.AddScoped<IPeriodIncomeSourceService, PeriodIncomeSourceService>();
            services.AddScoped<ICategoryBudgetService, CategoryBudgetService>();
            services.AddScoped<IBudgetReallocationService, BudgetReallocationService>();
            services.AddScoped<IDailySpendingSnapshotService, DailySpendingSnapshotService>();

            // Módulo 3: DebtsAndGoals (6 Services)
            services.AddScoped<IDebtTypeService, DebtTypeService>();
            services.AddScoped<IDebtService, DebtService>();
            services.AddScoped<ICreditCardProfileService, CreditCardProfileService>();
            services.AddScoped<IDebtInstallmentService, DebtInstallmentService>();
            services.AddScoped<ISavingsGoalService, SavingsGoalService>();
            services.AddScoped<ISavingsGoalMilestoneService, SavingsGoalMilestoneService>();

            // Módulo 4: Simulations (3 Services)
            services.AddScoped<ISimulationScenarioService, SimulationScenarioService>();
            services.AddScoped<ISimulationParameterItemService, SimulationParameterItemService>();
            services.AddScoped<ISimulationCategoryCutService, SimulationCategoryCutService>();

            // Módulo 5: Transactions (6 Services)
            services.AddScoped<ITransactionService, TransactionService>();
            services.AddScoped<ITransactionCategorySplitService, TransactionCategorySplitService>();
            services.AddScoped<ITransactionDebtSettlementService, TransactionDebtSettlementService>();
            services.AddScoped<ITransactionGoalDepositService, TransactionGoalDepositService>();
            services.AddScoped<INotificationParserRuleService, NotificationParserRuleService>();
            services.AddScoped<IMobileNotificationLogService, MobileNotificationLogService>();

            // Módulo 6: Productivity (7 Services)
            services.AddScoped<IActivityTagService, ActivityTagService>();
            services.AddScoped<IActivityService, ActivityService>();
            services.AddScoped<IActivitySubtaskService, ActivitySubtaskService>();
            services.AddScoped<IActivityScheduleService, ActivityScheduleService>();
            services.AddScoped<IActivityTimeLogService, ActivityTimeLogService>();
            services.AddScoped<IActivityFinancialCommitmentService, ActivityFinancialCommitmentService>();
            services.AddScoped<IActivityTagAssignmentService, ActivityTagAssignmentService>();

            return services;
        }
    }
}