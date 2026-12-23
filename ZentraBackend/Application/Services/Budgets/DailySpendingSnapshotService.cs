using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Application.Contracts.Repositories.Common;
using Application.Contracts.Services.Budgets;
using Application.Contracts.Services.Identity;
using Application.DTOs.Budgets.Responses;
using Domain.Entities.Budgets;
using Domain.ValueObjects.Budgets.DailySpendingSnapshot;

namespace Application.Services.Budgets
{
    public class DailySpendingSnapshotService : IDailySpendingSnapshotService
    {
        private readonly IUnitOfWork _unitOfWork;
        private readonly ICategoryBudgetService _categoryBudgetService;
        private readonly IUserClock _userClock;

        public DailySpendingSnapshotService(
            IUnitOfWork unitOfWork,
            ICategoryBudgetService categoryBudgetService,
            IUserClock userClock)
        {
            _unitOfWork = unitOfWork;
            _categoryBudgetService = categoryBudgetService;
            _userClock = userClock;
        }

        public async Task<DailySafeToSpendResponse> CalculateAndSaveTodaySnapshotAsync(Guid userId, Guid monthlyPeriodId)
        {
            var period = await _unitOfWork.MonthlyPeriods.GetByIdAsync(monthlyPeriodId)
                ?? throw new InvalidOperationException("El periodo mensual no existe.");

            if (period.UserId != userId)
                throw new InvalidOperationException("No tienes acceso a este periodo mensual.");

            var calendar = await _userClock.GetCalendarAsync(userId);
            var today = calendar.Today;
            var year = period.Year.Value;
            var month = period.Month.Value;
            var isCurrentMonth = calendar.IsCurrentMonth(year, month);

            var budgetStatuses = await _categoryBudgetService.GetStatusesByPeriodAsync(userId, monthlyPeriodId);
            var variableBudget = budgetStatuses.Sum(b => b.EffectiveLimit);

            var outflows = await _unitOfWork.Transactions.GetVariableOutflowsByPeriodAsync(monthlyPeriodId);
            var executedTotal = outflows.Sum(t => t.TotalAmount.Value);
            var executedToday = outflows
                .Where(t => calendar.DateOf(t.OccurredAt) == today)
                .Sum(t => t.TotalAmount.Value);

            // Pagos capturados por el APK sin categoría: ya salieron de la cuenta aunque no descuenten de ningún presupuesto
            var pendingCaptures = (await _unitOfWork.MobileNotificationLogs.GetUnreconciledByUserIdAsync(userId))
                .Where(l => calendar.DateOf(l.CapturedAt).Year == year && calendar.DateOf(l.CapturedAt).Month == month)
                .ToList();
            var pendingTotal = pendingCaptures.Sum(l => l.ExtractedAmount.Value);
            var pendingToday = pendingCaptures
                .Where(l => calendar.DateOf(l.CapturedAt) == today)
                .Sum(l => l.ExtractedAmount.Value);

            var reservedThisWeek = isCurrentMonth
                ? await _unitOfWork.ActivityFinancialCommitments.GetTotalUnexecutedReservedInWeekAsync(userId, calendar.CurrentWeekMonday)
                : 0m;

            var spentToday = executedToday + pendingToday;

            // Fórmula maestra: lo de hoy no entra, para que el tope no cambie con cada gasto del día.
            // Un exceso en una categoría no se limita a cero: debe bajar el tope de los días restantes.
            var availableAtStartOfDay = variableBudget - (executedTotal - executedToday) - (pendingTotal - pendingToday) - reservedThisWeek;
            var remainingDaysInMonth = CalculateRemainingDays(today, year, month);
            var safeToSpendToday = remainingDaysInMonth > 0
                ? Math.Round(Math.Max(0m, availableAtStartOfDay) / remainingDaysInMonth, 2, MidpointRounding.ToEven)
                : 0m;

            if (isCurrentMonth)
                await SaveSnapshotAsync(monthlyPeriodId, today, safeToSpendToday, spentToday, reservedThisWeek);

            return new DailySafeToSpendResponse(
                monthlyPeriodId,
                today,
                safeToSpendToday,
                spentToday,
                safeToSpendToday - spentToday,
                remainingDaysInMonth,
                availableAtStartOfDay - spentToday,
                reservedThisWeek,
                pendingTotal
            );
        }

        public async Task<IReadOnlyList<DailySafeToSpendResponse>> GetHistoryByPeriodAsync(Guid userId, Guid monthlyPeriodId)
        {
            var period = await _unitOfWork.MonthlyPeriods.GetByIdAsync(monthlyPeriodId);
            if (period is null || period.UserId != userId)
                return Array.Empty<DailySafeToSpendResponse>();

            var snapshots = await _unitOfWork.DailySpendingSnapshots.GetByMonthlyPeriodIdAsync(monthlyPeriodId);
            var daysInMonth = DateTime.DaysInMonth(period.Year.Value, period.Month.Value);

            return snapshots.Select(s =>
            {
                var remainingDays = Math.Max(1, (daysInMonth - s.SnapshotDate.Day) + 1);
                return new DailySafeToSpendResponse(
                    s.MonthlyPeriodId,
                    s.SnapshotDate,
                    s.CalculatedDailyLimit.Value,
                    s.ActualSpentThatDay.Value,
                    s.CalculatedDailyLimit.Value - s.ActualSpentThatDay.Value,
                    remainingDays,
                    0m,
                    s.CommittedInPlanner.Value
                );
            }).ToList();
        }

        private static int CalculateRemainingDays(DateOnly today, int year, int month)
        {
            var daysInMonth = DateTime.DaysInMonth(year, month);
            var firstDay = new DateOnly(year, month, 1);

            if (today < firstDay) return daysInMonth;
            if (today > firstDay.AddDays(daysInMonth - 1)) return 0;

            return daysInMonth - today.Day + 1;
        }

        private async Task SaveSnapshotAsync(
            Guid monthlyPeriodId,
            DateOnly today,
            decimal safeToSpendToday,
            decimal spentToday,
            decimal reservedThisWeek)
        {
            var existingSnapshot = await _unitOfWork.DailySpendingSnapshots.GetByDateAsync(monthlyPeriodId, today);
            if (existingSnapshot is not null)
            {
                existingSnapshot.RecalculateSnapshot(
                    new CalculatedDailyLimit(safeToSpendToday),
                    new ActualSpentAmount(spentToday),
                    new CommittedPlannerAmount(reservedThisWeek)
                );
                _unitOfWork.DailySpendingSnapshots.Update(existingSnapshot);
            }
            else
            {
                var snapshot = new DailySpendingSnapshot(
                    monthlyPeriodId,
                    today,
                    new CalculatedDailyLimit(safeToSpendToday),
                    new ActualSpentAmount(spentToday),
                    new CommittedPlannerAmount(reservedThisWeek)
                );
                await _unitOfWork.DailySpendingSnapshots.AddAsync(snapshot);
            }

            await _unitOfWork.SaveChangesAsync();
        }
    }
}
