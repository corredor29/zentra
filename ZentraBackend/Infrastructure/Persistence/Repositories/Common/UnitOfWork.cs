using System;
using System.Collections.Concurrent;
using System.Threading;
using System.Threading.Tasks;
using Application.Contracts.Repositories.Budgets;
using Application.Contracts.Repositories.Catalogs;
using Application.Contracts.Repositories.Common;
using Application.Contracts.Repositories.DebtsAndGoals;
using Application.Contracts.Repositories.Identity;
using Application.Contracts.Repositories.Productivity;
using Application.Contracts.Repositories.Simulations;
using Application.Contracts.Repositories.Transactions;
using Domain.Common;

namespace Infrastructure.Persistence.Repositories.Common
{
    public class UnitOfWork : IUnitOfWork
    {
        private readonly ZentraDbContext _context;
        private readonly ConcurrentDictionary<Type, object> _repositories = new();

        public UnitOfWork(
            ZentraDbContext context,
            IUserRepository users,
            IUserDeviceRepository userDevices,
            IUserRefreshTokenRepository userRefreshTokens,
            ISignalrConnectionRepository signalrConnections,
            IRealtimeNotificationRepository realtimeNotifications,
            IAccountTypeRepository accountTypes,
            IFinancialInstitutionRepository financialInstitutions,
            IFinancialAccountRepository financialAccounts,
            ICategoryGroupRepository categoryGroups,
            IMerchantRepository merchants,
            ICategoryRepository categories,
            IMonthlyPeriodRepository monthlyPeriods,
            IPeriodIncomeSourceRepository periodIncomeSources,
            ICategoryBudgetRepository categoryBudgets,
            IBudgetReallocationRepository budgetReallocations,
            IDailySpendingSnapshotRepository dailySpendingSnapshots,
            IDebtTypeRepository debtTypes,
            IDebtRepository debts,
            ICreditCardProfileRepository creditCardProfiles,
            IDebtInstallmentRepository debtInstallments,
            ISavingsGoalRepository savingsGoals,
            ISavingsGoalMilestoneRepository savingsGoalMilestones,
            ISimulationScenarioRepository simulationScenarios,
            ISimulationParameterItemRepository simulationParameterItems,
            ISimulationCategoryCutRepository simulationCategoryCuts,
            ITransactionRepository transactions,
            ITransactionCategorySplitRepository transactionCategorySplits,
            ITransactionDebtSettlementRepository transactionDebtSettlements,
            ITransactionGoalDepositRepository transactionGoalDeposits,
            INotificationParserRuleRepository notificationParserRules,
            IMobileNotificationLogRepository mobileNotificationLogs,
            IActivityTagRepository activityTags,
            IActivityRepository activities,
            IActivitySubtaskRepository activitySubtasks,
            IActivityScheduleRepository activitySchedules,
            IActivityTimeLogRepository activityTimeLogs,
            IActivityFinancialCommitmentRepository activityFinancialCommitments,
            IActivityTagAssignmentRepository activityTagAssignments)
        {
            _context = context;
            Users = users;
            UserDevices = userDevices;
            UserRefreshTokens = userRefreshTokens;
            SignalrConnections = signalrConnections;
            RealtimeNotifications = realtimeNotifications;
            AccountTypes = accountTypes;
            FinancialInstitutions = financialInstitutions;
            FinancialAccounts = financialAccounts;
            CategoryGroups = categoryGroups;
            Merchants = merchants;
            Categories = categories;
            MonthlyPeriods = monthlyPeriods;
            PeriodIncomeSources = periodIncomeSources;
            CategoryBudgets = categoryBudgets;
            BudgetReallocations = budgetReallocations;
            DailySpendingSnapshots = dailySpendingSnapshots;
            DebtTypes = debtTypes;
            Debts = debts;
            CreditCardProfiles = creditCardProfiles;
            DebtInstallments = debtInstallments;
            SavingsGoals = savingsGoals;
            SavingsGoalMilestones = savingsGoalMilestones;
            SimulationScenarios = simulationScenarios;
            SimulationParameterItems = simulationParameterItems;
            SimulationCategoryCuts = simulationCategoryCuts;
            Transactions = transactions;
            TransactionCategorySplits = transactionCategorySplits;
            TransactionDebtSettlements = transactionDebtSettlements;
            TransactionGoalDeposits = transactionGoalDeposits;
            NotificationParserRules = notificationParserRules;
            MobileNotificationLogs = mobileNotificationLogs;
            ActivityTags = activityTags;
            Activities = activities;
            ActivitySubtasks = activitySubtasks;
            ActivitySchedules = activitySchedules;
            ActivityTimeLogs = activityTimeLogs;
            ActivityFinancialCommitments = activityFinancialCommitments;
            ActivityTagAssignments = activityTagAssignments;
        }

        public IUserRepository Users { get; }
        public IUserDeviceRepository UserDevices { get; }
        public IUserRefreshTokenRepository UserRefreshTokens { get; }
        public ISignalrConnectionRepository SignalrConnections { get; }
        public IRealtimeNotificationRepository RealtimeNotifications { get; }

        public IAccountTypeRepository AccountTypes { get; }
        public IFinancialInstitutionRepository FinancialInstitutions { get; }
        public IFinancialAccountRepository FinancialAccounts { get; }
        public ICategoryGroupRepository CategoryGroups { get; }
        public IMerchantRepository Merchants { get; }

        public ICategoryRepository Categories { get; }
        public IMonthlyPeriodRepository MonthlyPeriods { get; }
        public IPeriodIncomeSourceRepository PeriodIncomeSources { get; }
        public ICategoryBudgetRepository CategoryBudgets { get; }
        public IBudgetReallocationRepository BudgetReallocations { get; }
        public IDailySpendingSnapshotRepository DailySpendingSnapshots { get; }

        public IDebtTypeRepository DebtTypes { get; }
        public IDebtRepository Debts { get; }
        public ICreditCardProfileRepository CreditCardProfiles { get; }
        public IDebtInstallmentRepository DebtInstallments { get; }
        public ISavingsGoalRepository SavingsGoals { get; }
        public ISavingsGoalMilestoneRepository SavingsGoalMilestones { get; }

        public ISimulationScenarioRepository SimulationScenarios { get; }
        public ISimulationParameterItemRepository SimulationParameterItems { get; }
        public ISimulationCategoryCutRepository SimulationCategoryCuts { get; }

        public ITransactionRepository Transactions { get; }
        public ITransactionCategorySplitRepository TransactionCategorySplits { get; }
        public ITransactionDebtSettlementRepository TransactionDebtSettlements { get; }
        public ITransactionGoalDepositRepository TransactionGoalDeposits { get; }
        public INotificationParserRuleRepository NotificationParserRules { get; }
        public IMobileNotificationLogRepository MobileNotificationLogs { get; }

        public IActivityTagRepository ActivityTags { get; }
        public IActivityRepository Activities { get; }
        public IActivitySubtaskRepository ActivitySubtasks { get; }
        public IActivityScheduleRepository ActivitySchedules { get; }
        public IActivityTimeLogRepository ActivityTimeLogs { get; }
        public IActivityFinancialCommitmentRepository ActivityFinancialCommitments { get; }
        public IActivityTagAssignmentRepository ActivityTagAssignments { get; }

        public IRepository<T> Repository<T>() where T : BaseEntity
        {
            return (IRepository<T>)_repositories.GetOrAdd(
                typeof(T),
                _ => new Repository<T>(_context));
        }

        public async Task<int> SaveChangesAsync(CancellationToken cancellationToken = default)
        {
            return await _context.SaveChangesAsync(cancellationToken);
        }
    }
}