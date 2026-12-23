using System;
using Domain.Entities.Budgets;
using Domain.Entities.Catalogs;
using Domain.Entities.DebtsAndGoals;
using Domain.Entities.Identity;
using Domain.Entities.Productivity;
using Domain.Entities.Simulations;
using Domain.Entities.Transactions;
using Infrastructure.Persistence.Configurations;
using Infrastructure.Persistence.Converters;
using Microsoft.EntityFrameworkCore;

namespace Infrastructure.Persistence
{
    public class ZentraDbContext : DbContext
    {
        public ZentraDbContext(DbContextOptions<ZentraDbContext> options)
            : base(options)
        {
        }

        // Módulo 0: Identity (5 tablas)
        public DbSet<User> Users => Set<User>();
        public DbSet<UserDevice> UserDevices => Set<UserDevice>();
        public DbSet<UserRefreshToken> UserRefreshTokens => Set<UserRefreshToken>();
        public DbSet<SignalrConnection> SignalrConnections => Set<SignalrConnection>();
        public DbSet<RealtimeNotification> RealtimeNotifications => Set<RealtimeNotification>();

        // Módulo 1: Catalogs (5 tablas)
        public DbSet<AccountType> AccountTypes => Set<AccountType>();
        public DbSet<FinancialInstitution> FinancialInstitutions => Set<FinancialInstitution>();
        public DbSet<FinancialAccount> FinancialAccounts => Set<FinancialAccount>();
        public DbSet<CategoryGroup> CategoryGroups => Set<CategoryGroup>();
        public DbSet<Merchant> Merchants => Set<Merchant>();

        // Módulo 2: Budgets (6 tablas)
        public DbSet<Category> Categories => Set<Category>();
        public DbSet<MonthlyPeriod> MonthlyPeriods => Set<MonthlyPeriod>();
        public DbSet<PeriodIncomeSource> PeriodIncomeSources => Set<PeriodIncomeSource>();
        public DbSet<CategoryBudget> CategoryBudgets => Set<CategoryBudget>();
        public DbSet<BudgetReallocation> BudgetReallocations => Set<BudgetReallocation>();
        public DbSet<DailySpendingSnapshot> DailySpendingSnapshots => Set<DailySpendingSnapshot>();

        // Módulo 3: DebtsAndGoals (6 tablas)
        public DbSet<DebtType> DebtTypes => Set<DebtType>();
        public DbSet<Debt> Debts => Set<Debt>();
        public DbSet<CreditCardProfile> CreditCardProfiles => Set<CreditCardProfile>();
        public DbSet<DebtInstallment> DebtInstallments => Set<DebtInstallment>();
        public DbSet<SavingsGoal> SavingsGoals => Set<SavingsGoal>();
        public DbSet<SavingsGoalMilestone> SavingsGoalMilestones => Set<SavingsGoalMilestone>();

        // Módulo 4: Simulations (3 tablas)
        public DbSet<SimulationScenario> SimulationScenarios => Set<SimulationScenario>();
        public DbSet<SimulationParameterItem> SimulationParameterItems => Set<SimulationParameterItem>();
        public DbSet<SimulationCategoryCut> SimulationCategoryCuts => Set<SimulationCategoryCut>();

        public DbSet<Transaction> Transactions => Set<Transaction>();
        public DbSet<TransactionCategorySplit> TransactionCategorySplits => Set<TransactionCategorySplit>();
        public DbSet<TransactionDebtSettlement> TransactionDebtSettlements => Set<TransactionDebtSettlement>();
        public DbSet<TransactionGoalDeposit> TransactionGoalDeposits => Set<TransactionGoalDeposit>();
        public DbSet<NotificationParserRule> NotificationParserRules => Set<NotificationParserRule>();
        public DbSet<MobileNotificationLog> MobileNotificationLogs => Set<MobileNotificationLog>();

        public DbSet<ActivityTag> ActivityTags => Set<ActivityTag>();
        public DbSet<Activity> Activities => Set<Activity>();
        public DbSet<ActivitySubtask> ActivitySubtasks => Set<ActivitySubtask>();
        public DbSet<ActivitySchedule> ActivitySchedules => Set<ActivitySchedule>();
        public DbSet<ActivityTimeLog> ActivityTimeLogs => Set<ActivityTimeLog>();
        public DbSet<ActivityFinancialCommitment> ActivityFinancialCommitments => Set<ActivityFinancialCommitment>();
        public DbSet<ActivityTagAssignment> ActivityTagAssignments => Set<ActivityTagAssignment>();

        protected override void ConfigureConventions(ModelConfigurationBuilder configurationBuilder)
        {
            configurationBuilder.Properties<DateTimeOffset>().HaveConversion<UtcDateTimeOffsetConverter>();
        }

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);
            modelBuilder.ApplyConfigurationsFromAssembly(typeof(ZentraDbContext).Assembly);
            DatabaseConstraints.Apply(modelBuilder);
        }
    }
}