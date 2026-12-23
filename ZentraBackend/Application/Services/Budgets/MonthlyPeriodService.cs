using System;
using System.Linq;
using System.Threading.Tasks;
using Application.Contracts.Repositories.Common;
using Application.Contracts.Services.Budgets;
using Application.Contracts.Services.Identity;
using Application.DTOs.Budgets.Requests;
using Application.DTOs.Budgets.Responses;
using Domain.Entities.Budgets;
using Domain.ValueObjects.Budgets.MonthlyPeriod;

namespace Application.Services.Budgets
{
    public class MonthlyPeriodService : IMonthlyPeriodService
    {
        private readonly IUnitOfWork _unitOfWork;
        private readonly ICategoryBudgetService _categoryBudgetService;
        private readonly IDailySpendingSnapshotService _dailySpendingSnapshotService;
        private readonly IUserClock _userClock;

        public MonthlyPeriodService(
            IUnitOfWork unitOfWork,
            ICategoryBudgetService categoryBudgetService,
            IDailySpendingSnapshotService dailySpendingSnapshotService,
            IUserClock userClock)
        {
            _userClock = userClock;
            _unitOfWork = unitOfWork;
            _categoryBudgetService = categoryBudgetService;
            _dailySpendingSnapshotService = dailySpendingSnapshotService;
        }

        public async Task<(MonthlyPeriodDashboardResponse Period, bool Created)> OpenOrGetAsync(
            Guid userId,
            OpenMonthlyPeriodRequest request)
        {
            var yearVo = new PeriodYear(request.Year);
            var monthVo = new PeriodMonth(request.Month);

            var existing = await _unitOfWork.MonthlyPeriods.GetByYearAndMonthAsync(userId, yearVo.Value, monthVo.Value);
            if (existing is not null)
            {
                var existingDashboard = await BuildDashboardResponseAsync(userId, existing);
                return (existingDashboard, false);
            }

            var period = new MonthlyPeriod(
                userId,
                yearVo,
                monthVo,
                new DailyMaxWorkMinutes(request.DailyMaxWorkMinutes)
            );

            await _unitOfWork.MonthlyPeriods.AddAsync(period);
            await _unitOfWork.SaveChangesAsync();

            var createdDashboard = await BuildDashboardResponseAsync(userId, period);
            return (createdDashboard, true);
        }

        public async Task<MonthlyPeriodDashboardResponse?> GetDashboardByYearAndMonthAsync(Guid userId, int year, int month)
        {
            var period = await _unitOfWork.MonthlyPeriods.GetByYearAndMonthAsync(userId, year, month);
            if (period is null || period.UserId != userId)
                return null;

            return await BuildDashboardResponseAsync(userId, period);
        }

        public async Task ClosePeriodAsync(Guid userId, Guid monthlyPeriodId)
        {
            var period = await _unitOfWork.MonthlyPeriods.GetByIdAsync(monthlyPeriodId);
            if (period is null || period.UserId != userId)
                return;

            period.ClosePeriod();
            _unitOfWork.MonthlyPeriods.Update(period);
            await _unitOfWork.SaveChangesAsync();
        }

        public async Task ReopenPeriodAsync(Guid userId, Guid monthlyPeriodId)
        {
            var period = await _unitOfWork.MonthlyPeriods.GetByIdAsync(monthlyPeriodId);
            if (period is null || period.UserId != userId)
                return;

            period.ReopenPeriod();
            _unitOfWork.MonthlyPeriods.Update(period);
            await _unitOfWork.SaveChangesAsync();
        }

        private async Task<MonthlyPeriodDashboardResponse> BuildDashboardResponseAsync(Guid userId, MonthlyPeriod period)
        {
            var incomes = await _unitOfWork.PeriodIncomeSources.GetByMonthlyPeriodIdAsync(period.Id);
            var totalExpectedIncome = incomes.Sum(i => i.ExpectedAmount.Value);

            var budgetStatuses = await _categoryBudgetService.GetStatusesByPeriodAsync(userId, period.Id);
            var totalAssignedToBudgets = budgetStatuses.Sum(b => b.EffectiveLimit);

            var committedInstallments = await _unitOfWork.DebtInstallments.GetCommittedByMonthAsync(userId, period.Year.Value, period.Month.Value);
            var totalDebtInstallments = committedInstallments.Sum(d => d.TotalInstallmentAmount);

            var totalSavingsGoals = await CalculateMonthlySavingsGoalsAsync(userId, period);

            var unassignedFreeCashFlow = totalExpectedIncome - totalAssignedToBudgets - totalDebtInstallments - totalSavingsGoals;

            var dailyStatus = await _dailySpendingSnapshotService.CalculateAndSaveTodaySnapshotAsync(userId, period.Id);

            return new MonthlyPeriodDashboardResponse(
                period.Id,
                period.Year.Value,
                period.Month.Value,
                totalExpectedIncome,
                totalAssignedToBudgets,
                totalDebtInstallments,
                totalSavingsGoals,
                unassignedFreeCashFlow,
                dailyStatus,
                budgetStatuses
            );
        }

        // Cuota mensual de cada meta: lo que le faltaba al iniciar el mes, repartido hasta la fecha deseada.
        // Se mide al inicio del mes para que abonar no aumente el flujo libre, igual que pagar una cuota de deuda.
        private async Task<decimal> CalculateMonthlySavingsGoalsAsync(Guid userId, MonthlyPeriod period)
        {
            var calendar = await _userClock.GetCalendarAsync(userId);
            var periodStart = new DateOnly(period.Year.Value, period.Month.Value, 1);
            var periodEnd = periodStart.AddMonths(1);

            var goals = await _unitOfWork.SavingsGoals.GetAllByUserIdAsync(userId);
            var total = 0m;

            foreach (var goal in goals)
            {
                if (calendar.DateOf(goal.CreatedAt) >= periodEnd)
                    continue;

                var deposits = await _unitOfWork.TransactionGoalDeposits.GetBySavingsGoalIdAsync(goal.Id);
                var savedBeforePeriod = deposits
                    .Where(d => calendar.DateOf(d.Transaction.OccurredAt) < periodStart)
                    .Sum(d => d.Transaction.TotalAmount.Value);
                var savedTotal = deposits.Sum(d => d.Transaction.TotalAmount.Value);

                var remainingAtStart = goal.TotalTargetCost.Value - savedBeforePeriod;
                if (remainingAtStart <= 0m)
                    continue;

                // Marcada como lograda sin haber completado los abonos: el usuario ya no aparta dinero para ella
                if (goal.IsAchieved && savedTotal < goal.TotalTargetCost.Value)
                    continue;

                var monthsLeft = Math.Max(1,
                    (goal.DesiredPurchaseDate.Year - periodStart.Year) * 12 +
                    (goal.DesiredPurchaseDate.Month - periodStart.Month) + 1);

                total += Math.Round(remainingAtStart / monthsLeft, 2, MidpointRounding.ToEven);
            }

            return total;
        }
    }
}