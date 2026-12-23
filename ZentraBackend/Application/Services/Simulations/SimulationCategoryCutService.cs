using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Application.Contracts.Repositories.Common;
using Application.Contracts.Services.Budgets;
using Application.Contracts.Services.Simulations;
using Application.DTOs.Simulations.Responses;

namespace Application.Services.Simulations
{
    public class SimulationCategoryCutService : ISimulationCategoryCutService
    {
        private readonly IUnitOfWork _unitOfWork;
        private readonly ICategoryBudgetService _categoryBudgetService;

        public SimulationCategoryCutService(
            IUnitOfWork unitOfWork,
            ICategoryBudgetService categoryBudgetService)
        {
            _unitOfWork = unitOfWork;
            _categoryBudgetService = categoryBudgetService;
        }

        public async Task<IReadOnlyList<SuggestedCategoryCutResponse>> GetByScenarioIdAsync(Guid userId, Guid scenarioId)
        {
            var scenario = await _unitOfWork.SimulationScenarios.GetByIdAsync(scenarioId);
            if (scenario is null)
                return Array.Empty<SuggestedCategoryCutResponse>();

            var period = await _unitOfWork.MonthlyPeriods.GetByIdAsync(scenario.MonthlyPeriodId);
            if (period is null || period.UserId != userId)
                return Array.Empty<SuggestedCategoryCutResponse>();

            var cuts = await _unitOfWork.SimulationCategoryCuts.GetByScenarioIdAsync(scenarioId);
            var results = new List<SuggestedCategoryCutResponse>(cuts.Count);

            foreach (var cut in cuts)
            {
                var status = await _categoryBudgetService.GetStatusByIdAsync(userId, cut.CategoryBudgetId);
                if (status is not null)
                {
                    results.Add(new SuggestedCategoryCutResponse(
                        cut.CategoryBudgetId,
                        status.CategoryName,
                        status.EffectiveLimit,
                        cut.SuggestedCutAmount.Value,
                        Math.Max(0m, status.EffectiveLimit - cut.SuggestedCutAmount.Value)
                    ));
                }
            }

            return results;
        }

        public async Task<IReadOnlyList<SuggestedCategoryCutResponse>> CalculateOptimalCutsAsync(
            Guid userId,
            Guid monthlyPeriodId,
            decimal monthlyShortfall)
        {
            if (monthlyShortfall <= 0)
                return Array.Empty<SuggestedCategoryCutResponse>();

            var cuttableGroups = await _unitOfWork.CategoryGroups.GetCuttableGroupsAsync();
            var cuttableGroupIds = cuttableGroups.Select(g => g.Id).ToHashSet();

            var userCategories = await _unitOfWork.Categories.GetActiveByUserIdAsync(userId);
            var cuttableCategoryIds = userCategories
                .Where(c => cuttableGroupIds.Contains(c.CategoryGroupId))
                .Select(c => c.Id)
                .ToHashSet();

            var budgetStatuses = await _categoryBudgetService.GetStatusesByPeriodAsync(userId, monthlyPeriodId);
            var candidateBudgets = budgetStatuses
                .Where(b => cuttableCategoryIds.Contains(b.CategoryId) && b.AvailableAmount > 0)
                .OrderByDescending(b => b.AvailableAmount)
                .ToList();

            var totalCuttableAvailable = candidateBudgets.Sum(b => b.AvailableAmount);
            if (totalCuttableAvailable <= 0)
                return Array.Empty<SuggestedCategoryCutResponse>();

            var results = new List<SuggestedCategoryCutResponse>();
            decimal remainingToCut = monthlyShortfall;

            foreach (var candidate in candidateBudgets)
            {
                if (remainingToCut <= 0) break;

                decimal proportionalShare = Math.Round(
                    monthlyShortfall * (candidate.AvailableAmount / totalCuttableAvailable),
                    2,
                    MidpointRounding.ToEven);

                decimal actualCut = Math.Min(candidate.AvailableAmount, Math.Min(remainingToCut, Math.Max(proportionalShare, 1m)));

                if (actualCut > 0)
                {
                    results.Add(new SuggestedCategoryCutResponse(
                        candidate.CategoryBudgetId,
                        candidate.CategoryName,
                        candidate.EffectiveLimit,
                        actualCut,
                        candidate.EffectiveLimit - actualCut
                    ));

                    remainingToCut -= actualCut;
                }
            }

            return results;
        }
    }
}