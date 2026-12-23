using System;
using Application.Contracts.Repositories.Budgets;
using Application.Contracts.Repositories.Catalogs;
using Application.Contracts.Repositories.Common;
using Application.Contracts.Repositories.DebtsAndGoals;
using Application.Contracts.Repositories.Identity;
using Application.Contracts.Repositories.Productivity;
using Application.Contracts.Repositories.Simulations;
using Application.Contracts.Repositories.Transactions;
using Infrastructure.Persistence;
using Infrastructure.Persistence.Repositories.Budgets;
using Infrastructure.Persistence.Repositories.Catalogs;
using Infrastructure.Persistence.Repositories.Common;
using Infrastructure.Persistence.Repositories.DebtsAndGoals;
using Infrastructure.Persistence.Repositories.Identity;
using Infrastructure.Persistence.Repositories.Productivity;
using Infrastructure.Persistence.Repositories.Simulations;
using Infrastructure.Persistence.Repositories.Transactions;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;

namespace Infrastructure
{
    public static class DependencyInjection
    {
        public static IServiceCollection AddInfrastructureServices(
            this IServiceCollection services,
            IConfiguration configuration)
        {
            var connectionString = configuration.GetConnectionString("DefaultConnection")
                ?? throw new InvalidOperationException("No se encontró la cadena de conexión 'DefaultConnection' en appsettings.json.");

            services.AddDbContext<ZentraDbContext>(options =>
                options.UseNpgsql(connectionString)
                       .UseSnakeCaseNamingConvention());

            // Base & Unit of Work
            services.AddScoped(typeof(IRepository<>), typeof(Repository<>));
            services.AddScoped<IUnitOfWork, UnitOfWork>();

            // Módulo 0: Identity (5 Repositorios)
            services.AddScoped<IUserRepository, UserRepository>();
            services.AddScoped<IUserDeviceRepository, UserDeviceRepository>();
            services.AddScoped<IUserRefreshTokenRepository, UserRefreshTokenRepository>();
            services.AddScoped<ISignalrConnectionRepository, SignalrConnectionRepository>();
            services.AddScoped<IRealtimeNotificationRepository, RealtimeNotificationRepository>();

            // Módulo 1: Catalogs (5 Repositorios)
            services.AddScoped<IAccountTypeRepository, AccountTypeRepository>();
            services.AddScoped<IFinancialInstitutionRepository, FinancialInstitutionRepository>();
            services.AddScoped<IFinancialAccountRepository, FinancialAccountRepository>();
            services.AddScoped<ICategoryGroupRepository, CategoryGroupRepository>();
            services.AddScoped<IMerchantRepository, MerchantRepository>();

            // Módulo 2: Budgets (6 Repositorios)
            services.AddScoped<ICategoryRepository, CategoryRepository>();
            services.AddScoped<IMonthlyPeriodRepository, MonthlyPeriodRepository>();
            services.AddScoped<IPeriodIncomeSourceRepository, PeriodIncomeSourceRepository>();
            services.AddScoped<ICategoryBudgetRepository, CategoryBudgetRepository>();
            services.AddScoped<IBudgetReallocationRepository, BudgetReallocationRepository>();
            services.AddScoped<IDailySpendingSnapshotRepository, DailySpendingSnapshotRepository>();

            // Módulo 3: DebtsAndGoals (6 Repositorios)
            services.AddScoped<IDebtTypeRepository, DebtTypeRepository>();
            services.AddScoped<IDebtRepository, DebtRepository>();
            services.AddScoped<ICreditCardProfileRepository, CreditCardProfileRepository>();
            services.AddScoped<IDebtInstallmentRepository, DebtInstallmentRepository>();
            services.AddScoped<ISavingsGoalRepository, SavingsGoalRepository>();
            services.AddScoped<ISavingsGoalMilestoneRepository, SavingsGoalMilestoneRepository>();

            // Módulo 4: Simulations (3 Repositorios)
            services.AddScoped<ISimulationScenarioRepository, SimulationScenarioRepository>();
            services.AddScoped<ISimulationParameterItemRepository, SimulationParameterItemRepository>();
            services.AddScoped<ISimulationCategoryCutRepository, SimulationCategoryCutRepository>();

            // Módulo 5: Transactions (6 Repositorios)
            services.AddScoped<ITransactionRepository, TransactionRepository>();
            services.AddScoped<ITransactionCategorySplitRepository, TransactionCategorySplitRepository>();
            services.AddScoped<ITransactionDebtSettlementRepository, TransactionDebtSettlementRepository>();
            services.AddScoped<ITransactionGoalDepositRepository, TransactionGoalDepositRepository>();
            services.AddScoped<INotificationParserRuleRepository, NotificationParserRuleRepository>();
            services.AddScoped<IMobileNotificationLogRepository, MobileNotificationLogRepository>();

            // Módulo 6: Productivity (7 Repositorios)
            services.AddScoped<IActivityTagRepository, ActivityTagRepository>();
            services.AddScoped<IActivityRepository, ActivityRepository>();
            services.AddScoped<IActivitySubtaskRepository, ActivitySubtaskRepository>();
            services.AddScoped<IActivityScheduleRepository, ActivityScheduleRepository>();
            services.AddScoped<IActivityTimeLogRepository, ActivityTimeLogRepository>();
            services.AddScoped<IActivityFinancialCommitmentRepository, ActivityFinancialCommitmentRepository>();
            services.AddScoped<IActivityTagAssignmentRepository, ActivityTagAssignmentRepository>();

            return services;
        }
    }
}