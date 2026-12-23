using System.Threading;
using System.Threading.Tasks;
using System;
using Application.Contracts.Repositories.Budgets;
using Application.Contracts.Repositories.Catalogs;
using Application.Contracts.Repositories.DebtsAndGoals;
using Application.Contracts.Repositories.Identity;
using Application.Contracts.Repositories.Productivity;
using Application.Contracts.Repositories.Simulations;
using Application.Contracts.Repositories.Transactions;
using Domain.Common;

namespace Application.Contracts.Repositories.Common
{
    public interface IUnitOfWork
    {
        IRepository<T> Repository<T>() where T : BaseEntity;

        IUserRepository Users { get; }
        IUserDeviceRepository UserDevices { get; }
        IUserRefreshTokenRepository UserRefreshTokens { get; }
        ISignalrConnectionRepository SignalrConnections { get; }
        IRealtimeNotificationRepository RealtimeNotifications { get; }

        IAccountTypeRepository AccountTypes { get; }
        IFinancialInstitutionRepository FinancialInstitutions { get; }
        IFinancialAccountRepository FinancialAccounts { get; }
        ICategoryGroupRepository CategoryGroups { get; }
        IMerchantRepository Merchants { get; }

        ICategoryRepository Categories { get; }
        IMonthlyPeriodRepository MonthlyPeriods { get; }
        IPeriodIncomeSourceRepository PeriodIncomeSources { get; }
        ICategoryBudgetRepository CategoryBudgets { get; }
        IBudgetReallocationRepository BudgetReallocations { get; }
        IDailySpendingSnapshotRepository DailySpendingSnapshots { get; }

        IDebtTypeRepository DebtTypes { get; }
        IDebtRepository Debts { get; }
        ICreditCardProfileRepository CreditCardProfiles { get; }
        IDebtInstallmentRepository DebtInstallments { get; }
        ISavingsGoalRepository SavingsGoals { get; }
        ISavingsGoalMilestoneRepository SavingsGoalMilestones { get; }

        ISimulationScenarioRepository SimulationScenarios { get; }
        ISimulationParameterItemRepository SimulationParameterItems { get; }
        ISimulationCategoryCutRepository SimulationCategoryCuts { get; }

        ITransactionRepository Transactions { get; }
        ITransactionCategorySplitRepository TransactionCategorySplits { get; }
        ITransactionDebtSettlementRepository TransactionDebtSettlements { get; }
        ITransactionGoalDepositRepository TransactionGoalDeposits { get; }
        INotificationParserRuleRepository NotificationParserRules { get; }
        IMobileNotificationLogRepository MobileNotificationLogs { get; }

        IActivityTagRepository ActivityTags { get; }
        IActivityRepository Activities { get; }
        IActivitySubtaskRepository ActivitySubtasks { get; }
        IActivityScheduleRepository ActivitySchedules { get; }
        IActivityTimeLogRepository ActivityTimeLogs { get; }
        IActivityFinancialCommitmentRepository ActivityFinancialCommitments { get; }
        IActivityTagAssignmentRepository ActivityTagAssignments { get; }

        // Las llamadas anidadas se unen a la transacción abierta: todo se confirma o se descarta junto.
        Task<T> ExecuteInTransactionAsync<T>(Func<Task<T>> operation);
        Task ExecuteInTransactionAsync(Func<Task> operation);

        // Para avisos a otros dispositivos: si salieran antes de confirmar, leerían datos viejos o que nunca existieron.
        Task RunAfterCommitAsync(Func<Task> action);

        Task<int> SaveChangesAsync(CancellationToken cancellationToken = default);
    }
}