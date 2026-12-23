using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using Application.DTOs.Simulations.Requests;
using Application.DTOs.Simulations.Responses;

namespace Application.Contracts.Services.Simulations
{
    public interface ISimulationScenarioService
    {
        Task<PurchaseSimulationResultResponse> SimulateAndSavePurchaseScenarioAsync(Guid userId, SimulatePurchaseScenarioRequest request);
        Task<IReadOnlyList<PurchaseSimulationResultResponse>> GetByMonthlyPeriodIdAsync(Guid userId, Guid monthlyPeriodId);
        Task DeleteScenarioAsync(Guid userId, Guid scenarioId);
    }
}