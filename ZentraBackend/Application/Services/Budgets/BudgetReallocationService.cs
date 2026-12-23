using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using Application.Contracts.Repositories.Common;
using Application.Contracts.Services.Budgets;
using Application.Contracts.Services.Realtime;
using Application.DTOs.Budgets.Requests;
using Domain.Entities.Budgets;
using Domain.ValueObjects.Budgets.BudgetReallocation;

namespace Application.Services.Budgets
{
    public class BudgetReallocationService : IBudgetReallocationService
    {
        private readonly IUnitOfWork _unitOfWork;
        private readonly ICategoryBudgetService _categoryBudgetService;
        private readonly IRealtimeEventPublisher _realtimePublisher;

        public BudgetReallocationService(
            IUnitOfWork unitOfWork,
            ICategoryBudgetService categoryBudgetService,
            IRealtimeEventPublisher realtimePublisher)
        {
            _unitOfWork = unitOfWork;
            _categoryBudgetService = categoryBudgetService;
            _realtimePublisher = realtimePublisher;
        }

        public async Task<IReadOnlyList<BudgetReallocation>> GetByMonthlyPeriodIdAsync(Guid userId, Guid monthlyPeriodId)
        {
            var period = await _unitOfWork.MonthlyPeriods.GetByIdAsync(monthlyPeriodId);
            if (period is null || period.UserId != userId)
                return Array.Empty<BudgetReallocation>();

            return await _unitOfWork.BudgetReallocations.GetByMonthlyPeriodIdAsync(monthlyPeriodId);
        }

        public Task<BudgetReallocation> ReallocateAsync(Guid userId, ReallocateBudgetRequest request)
            => _unitOfWork.ExecuteInTransactionAsync(() => ReallocateCoreAsync(userId, request));

        private async Task<BudgetReallocation> ReallocateCoreAsync(Guid userId, ReallocateBudgetRequest request)
        {
            var fromStatus = await _categoryBudgetService.GetStatusByIdAsync(userId, request.FromCategoryBudgetId)
                ?? throw new InvalidOperationException("El presupuesto de origen no existe o no pertenece al usuario.");

            var toStatus = await _categoryBudgetService.GetStatusByIdAsync(userId, request.ToCategoryBudgetId)
                ?? throw new InvalidOperationException("El presupuesto de destino no existe o no pertenece al usuario.");

            var fromBudget = await _unitOfWork.CategoryBudgets.GetByIdAsync(request.FromCategoryBudgetId);
            var toBudget = await _unitOfWork.CategoryBudgets.GetByIdAsync(request.ToCategoryBudgetId);
            if (fromBudget?.MonthlyPeriodId != toBudget?.MonthlyPeriodId)
                throw new InvalidOperationException("Solo se puede reasignar entre presupuestos del mismo periodo mensual.");

            var period = await _unitOfWork.MonthlyPeriods.GetByIdAsync(fromBudget!.MonthlyPeriodId);
            period!.EnsureOpen();

            if (fromStatus.AvailableAmount < request.MovedAmount)
                throw new InvalidOperationException(
                    $"Fondos insuficientes en '{fromStatus.CategoryName}'. Disponible: {fromStatus.AvailableAmount:C2}.");

            var budgetLevelsBefore = await _realtimePublisher.CaptureBudgetLevelsAsync(
                userId,
                fromBudget.MonthlyPeriodId,
                new[] { fromStatus.CategoryId, toStatus.CategoryId });

            var reallocation = new BudgetReallocation(
                request.FromCategoryBudgetId,
                toStatus.CategoryBudgetId,
                new MovedAmount(request.MovedAmount),
                new ReallocationReason(request.Reason)
            );

            await _unitOfWork.BudgetReallocations.AddAsync(reallocation);
            await _unitOfWork.SaveChangesAsync();

            await _realtimePublisher.PublishDailyLimitUpdatedAsync(userId, fromBudget.MonthlyPeriodId);
            await _realtimePublisher.PublishBudgetThresholdCrossingsAsync(userId, budgetLevelsBefore);

            return reallocation;
        }
    }
}