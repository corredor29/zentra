using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using Application.Contracts.Repositories.Common;
using Application.Contracts.Services.Budgets;
using Application.Contracts.Services.Identity;
using Application.DTOs.Budgets.Requests;
using Application.DTOs.Budgets.Responses;
using Domain.Entities.Budgets;
using Domain.Exceptions;
using Domain.ValueObjects.Budgets.CategoryBudget;

namespace Application.Services.Budgets
{
    public class CategoryBudgetService : ICategoryBudgetService
    {
        private readonly IUnitOfWork _unitOfWork;
        private readonly IUserClock _userClock;

        public CategoryBudgetService(IUnitOfWork unitOfWork, IUserClock userClock)
        {
            _unitOfWork = unitOfWork;
            _userClock = userClock;
        }

        public async Task<IReadOnlyList<CategoryBudgetStatusResponse>> GetStatusesByPeriodAsync(Guid userId, Guid monthlyPeriodId)
        {
            var period = await _unitOfWork.MonthlyPeriods.GetByIdAsync(monthlyPeriodId);
            if (period is null || period.UserId != userId)
                return Array.Empty<CategoryBudgetStatusResponse>();

            var budgets = await _unitOfWork.CategoryBudgets.GetByMonthlyPeriodIdWithDetailsAsync(monthlyPeriodId);
            var results = new List<CategoryBudgetStatusResponse>(budgets.Count);

            foreach (var budget in budgets)
            {
                results.Add(await BuildStatusDtoAsync(userId, budget));
            }

            return results;
        }

        public async Task<CategoryBudgetStatusResponse?> GetStatusByIdAsync(Guid userId, Guid categoryBudgetId)
        {
            var budget = await _unitOfWork.CategoryBudgets.GetByIdAsync(categoryBudgetId);
            if (budget is null) return null;

            var period = await _unitOfWork.MonthlyPeriods.GetByIdAsync(budget.MonthlyPeriodId);
            if (period is null || period.UserId != userId)
                return null;

            return await BuildStatusDtoAsync(userId, budget);
        }

        public async Task<CategoryBudgetStatusResponse> UpsertAsync(Guid userId, UpsertCategoryBudgetRequest request)
        {
            var period = await _unitOfWork.MonthlyPeriods.GetByIdAsync(request.MonthlyPeriodId);
            if (period is null || period.UserId != userId)
                throw new InvalidOperationException("El periodo mensual no existe o no pertenece al usuario.");

            period.EnsureOpen();

            var category = await _unitOfWork.Categories.GetByIdAsync(request.CategoryId);
            if (category is null || category.UserId != userId)
                throw new InvalidOperationException("La categoría no existe o no pertenece al usuario.");

            var existing = await _unitOfWork.CategoryBudgets.GetByPeriodAndCategoryAsync(request.MonthlyPeriodId, request.CategoryId);
            var limitVo = new InitialAssignedLimit(request.InitialAssignedLimit);
            var thresholdVo = new AlertThresholdPercent(request.AlertThresholdPercent);

            if (existing is not null)
            {
                existing.UpdateLimit(limitVo);
                existing.UpdateAlertThreshold(thresholdVo);
                _unitOfWork.CategoryBudgets.Update(existing);
                await _unitOfWork.SaveChangesAsync();
                return await BuildStatusDtoAsync(userId, existing);
            }

            var newBudget = new CategoryBudget(
                request.MonthlyPeriodId,
                request.CategoryId,
                limitVo,
                thresholdVo
            );

            await _unitOfWork.CategoryBudgets.AddAsync(newBudget);
            await _unitOfWork.SaveChangesAsync();

            var created = await _unitOfWork.CategoryBudgets.GetByIdAsync(newBudget.Id);
            return await BuildStatusDtoAsync(userId, created ?? newBudget);
        }

        // Devuelve el sobregiro en vez de lanzarlo: la captura automática lo usa para dejar el pago pendiente.
        // Las reservas del planificador no cuentan, porque al completar una actividad su propia reserva se volvería gasto.
        public async Task<BudgetOverdraftException?> FindOverdraftAsync(Guid monthlyPeriodId, Guid categoryId, decimal amount)
        {
            var budget = await _unitOfWork.CategoryBudgets.GetByPeriodAndCategoryAsync(monthlyPeriodId, categoryId);
            if (budget is null)
                return null;

            var netReallocated = await _unitOfWork.BudgetReallocations.GetNetReallocatedAmountForBudgetAsync(budget.Id);
            var spent = await _unitOfWork.TransactionCategorySplits.GetTotalSpentByCategoryInPeriodAsync(monthlyPeriodId, categoryId);
            var excess = spent + amount - Math.Max(0m, budget.InitialAssignedLimit.Value + netReallocated);
            if (excess <= 0m)
                return null;

            var category = await _unitOfWork.Categories.GetByIdAsync(categoryId);
            return new BudgetOverdraftException(budget.Id, category?.Name.Value ?? string.Empty, excess);
        }

        private async Task<CategoryBudgetStatusResponse> BuildStatusDtoAsync(Guid userId, CategoryBudget budget)
        {
            var category = budget.Category ?? await _unitOfWork.Categories.GetByIdAsync(budget.CategoryId);
            var netReallocated = await _unitOfWork.BudgetReallocations.GetNetReallocatedAmountForBudgetAsync(budget.Id);
            var effectiveLimit = Math.Max(0m, budget.InitialAssignedLimit.Value + netReallocated);

            var spentAmount = await _unitOfWork.TransactionCategorySplits
                .GetTotalSpentByCategoryInPeriodAsync(budget.MonthlyPeriodId, budget.CategoryId);

            // Las reservas bloquean presupuesto solo durante su semana y solo en el mes en curso
            var period = await _unitOfWork.MonthlyPeriods.GetByIdAsync(budget.MonthlyPeriodId);
            var calendar = await _userClock.GetCalendarAsync(userId);
            var committedInPlanner = period is not null && calendar.IsCurrentMonth(period.Year.Value, period.Month.Value)
                ? await _unitOfWork.ActivityFinancialCommitments
                    .GetTotalUnexecutedReservedByCategoryInWeekAsync(userId, budget.CategoryId, calendar.CurrentWeekMonday)
                : 0m;

            var totalConsumed = spentAmount + committedInPlanner;
            var availableAmount = effectiveLimit - totalConsumed;

            var consumedPercentage = effectiveLimit > 0
                ? Math.Round((totalConsumed / effectiveLimit) * 100m, 2)
                : (totalConsumed > 0 ? 100m : 0m);

            var semaphoreStatus = consumedPercentage >= 100m
                ? "RED"
                : (consumedPercentage >= budget.AlertThresholdPercent.Value ? "YELLOW" : "GREEN");

            return new CategoryBudgetStatusResponse(
                budget.Id,
                budget.CategoryId,
                category?.Name.Value ?? string.Empty,
                category?.ColorHex.Value ?? "#3B82F6",
                category?.IconName.Value ?? "tag",
                budget.InitialAssignedLimit.Value,
                netReallocated,
                effectiveLimit,
                spentAmount,
                committedInPlanner,
                availableAmount,
                consumedPercentage,
                semaphoreStatus
            );
        }
    }
}