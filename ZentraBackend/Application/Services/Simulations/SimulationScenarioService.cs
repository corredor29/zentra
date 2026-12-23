using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Application.Contracts.Repositories.Common;
using Application.Contracts.Services.Budgets;
using Application.Contracts.Services.Simulations;
using Application.DTOs.Simulations.Requests;
using Application.DTOs.Simulations.Responses;
using Domain.Entities.Simulations;
using Domain.ValueObjects.Simulations.SimulationCategoryCut;
using Domain.ValueObjects.Simulations.SimulationScenario;

namespace Application.Services.Simulations
{
    public class SimulationScenarioService : ISimulationScenarioService
    {
        private readonly IUnitOfWork _unitOfWork;
        private readonly IMonthlyPeriodService _monthlyPeriodService;
        private readonly ISimulationParameterItemService _parameterItemService;
        private readonly ISimulationCategoryCutService _categoryCutService;

        public SimulationScenarioService(
            IUnitOfWork unitOfWork,
            IMonthlyPeriodService monthlyPeriodService,
            ISimulationParameterItemService parameterItemService,
            ISimulationCategoryCutService categoryCutService)
        {
            _unitOfWork = unitOfWork;
            _monthlyPeriodService = monthlyPeriodService;
            _parameterItemService = parameterItemService;
            _categoryCutService = categoryCutService;
        }

        public Task<PurchaseSimulationResultResponse> SimulateAndSavePurchaseScenarioAsync(
            Guid userId,
            SimulatePurchaseScenarioRequest request)
            => _unitOfWork.ExecuteInTransactionAsync(() => SimulateAndSavePurchaseScenarioCoreAsync(userId, request));

        private async Task<PurchaseSimulationResultResponse> SimulateAndSavePurchaseScenarioCoreAsync(
            Guid userId,
            SimulatePurchaseScenarioRequest request)
        {
            var period = await _unitOfWork.MonthlyPeriods.GetByIdAsync(request.MonthlyPeriodId)
                ?? throw new InvalidOperationException("El periodo mensual no existe.");

            if (period.UserId != userId)
                throw new InvalidOperationException("No tienes acceso a este periodo mensual.");

            var dashboard = await _monthlyPeriodService.GetDashboardByYearAndMonthAsync(
                userId,
                period.Year.Value,
                period.Month.Value)
                ?? throw new InvalidOperationException("No se pudo cargar el tablero del periodo.");

            var desiredMonths = Math.Max(1, request.DesiredMonths);
            var requiredMonthlySaving = Math.Round(request.TargetAmount / desiredMonths, 2, MidpointRounding.ToEven);
            var currentFreeCashFlow = Math.Max(0m, dashboard.UnassignedFreeCashFlow);
            var isViableWithoutCuts = currentFreeCashFlow >= requiredMonthlySaving;

            IReadOnlyList<SuggestedCategoryCutResponse> suggestedCuts = Array.Empty<SuggestedCategoryCutResponse>();
            if (!isViableWithoutCuts)
            {
                var shortfall = requiredMonthlySaving - currentFreeCashFlow;
                suggestedCuts = await _categoryCutService.CalculateOptimalCutsAsync(userId, period.Id, shortfall);
            }

            decimal rate = request.CreditInterestRateMonthly / 100m;
            decimal estimatedMonthlyInstallment = rate == 0m
                ? requiredMonthlySaving
                : Math.Round(
                    request.TargetAmount * (rate * (decimal)Math.Pow((double)(1 + rate), desiredMonths)) /
                    ((decimal)Math.Pow((double)(1 + rate), desiredMonths) - 1),
                    2,
                    MidpointRounding.ToEven);

            decimal totalPaidIfFinanced = estimatedMonthlyInstallment * desiredMonths;
            decimal totalInterestPaid = Math.Max(0m, totalPaidIfFinanced - request.TargetAmount);

            int remainingDays = Math.Max(1, dashboard.DailyStatus.RemainingDaysInMonth);
            decimal dailyImpact = Math.Round(estimatedMonthlyInstallment / remainingDays, 2, MidpointRounding.ToEven);
            decimal newDailySafeToSpend = Math.Max(0m, dashboard.DailyStatus.SafeToSpendToday - dailyImpact);

            decimal totalDebtAfterPurchase = dashboard.TotalDebtInstallmentsThisMonth + estimatedMonthlyInstallment;
            bool exceedsHealthyDebtRatio = dashboard.TotalExpectedIncome > 0 &&
                                           (totalDebtAfterPurchase / dashboard.TotalExpectedIncome) > 0.30m;

            var scenario = new SimulationScenario(
                period.Id,
                new ScenarioTitle(request.ItemName),
                new ScenarioTargetAmount(request.TargetAmount),
                new SimulatedMonths(desiredMonths),
                new RequiredMonthlySaving(requiredMonthlySaving),
                isViableWithoutCuts
            );

            await _unitOfWork.SimulationScenarios.AddAsync(scenario);
            await _unitOfWork.SaveChangesAsync();

            var parameters = new Dictionary<string, decimal>
            {
                ["CREDIT_INTEREST_RATE_MONTHLY"] = request.CreditInterestRateMonthly,
                ["ESTIMATED_MONTHLY_INSTALLMENT"] = estimatedMonthlyInstallment,
                ["TOTAL_INTEREST_PAID"] = totalInterestPaid,
                ["NEW_DAILY_SAFE_TO_SPEND"] = newDailySafeToSpend
            };

            await _parameterItemService.SaveParametersAsync(scenario.Id, parameters);

            if (suggestedCuts.Count > 0)
            {
                var cutEntities = suggestedCuts.Select(c => new SimulationCategoryCut(
                    scenario.Id,
                    c.CategoryBudgetId,
                    new SuggestedCutAmount(c.SuggestedCutAmount)
                )).ToList();

                await _unitOfWork.SimulationCategoryCuts.AddRangeAsync(cutEntities);
                await _unitOfWork.SaveChangesAsync();
            }

            var estimatedCashDate = DateOnly.FromDateTime(DateTime.UtcNow).AddMonths(desiredMonths);

            return new PurchaseSimulationResultResponse(
                scenario.Title.Value,
                scenario.TargetAmount.Value,
                scenario.SimulatedMonths.Value,
                scenario.RequiredMonthlySaving.Value,
                currentFreeCashFlow,
                scenario.IsViableWithoutCuts,
                estimatedCashDate,
                suggestedCuts,
                estimatedMonthlyInstallment,
                totalInterestPaid,
                newDailySafeToSpend,
                exceedsHealthyDebtRatio
            );
        }

        public async Task<IReadOnlyList<PurchaseSimulationResultResponse>> GetByMonthlyPeriodIdAsync(
            Guid userId,
            Guid monthlyPeriodId)
        {
            var period = await _unitOfWork.MonthlyPeriods.GetByIdAsync(monthlyPeriodId);
            if (period is null || period.UserId != userId)
                return Array.Empty<PurchaseSimulationResultResponse>();

            var scenarios = await _unitOfWork.SimulationScenarios.GetByMonthlyPeriodIdAsync(monthlyPeriodId);
            var results = new List<PurchaseSimulationResultResponse>(scenarios.Count);

            foreach (var s in scenarios.OrderByDescending(x => x.CreatedAt))
            {
                var cuts = await _categoryCutService.GetByScenarioIdAsync(userId, s.Id);
                var parameters = await _parameterItemService.GetByScenarioIdAsync(userId, s.Id);
                var paramDict = parameters.ToDictionary(p => p.ParameterKey.Value, p => p.ParameterNumericValue.Value);

                paramDict.TryGetValue("ESTIMATED_MONTHLY_INSTALLMENT", out var installment);
                paramDict.TryGetValue("TOTAL_INTEREST_PAID", out var totalInterest);
                paramDict.TryGetValue("NEW_DAILY_SAFE_TO_SPEND", out var newDailyLimit);

                results.Add(new PurchaseSimulationResultResponse(
                    s.Title.Value,
                    s.TargetAmount.Value,
                    s.SimulatedMonths.Value,
                    s.RequiredMonthlySaving.Value,
                    0m,
                    s.IsViableWithoutCuts,
                    DateOnly.FromDateTime(s.CreatedAt.UtcDateTime).AddMonths(s.SimulatedMonths.Value),
                    cuts,
                    installment,
                    totalInterest,
                    newDailyLimit,
                    false
                ));
            }

            return results;
        }

        public async Task DeleteScenarioAsync(Guid userId, Guid scenarioId)
        {
            var scenario = await _unitOfWork.SimulationScenarios.GetByIdAsync(scenarioId);
            if (scenario is null) return;

            var period = await _unitOfWork.MonthlyPeriods.GetByIdAsync(scenario.MonthlyPeriodId);
            if (period is null || period.UserId != userId)
                return;

            _unitOfWork.SimulationScenarios.Delete(scenario);
            await _unitOfWork.SaveChangesAsync();
        }
    }
}