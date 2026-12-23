using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using Application.DTOs.Simulations.Responses;

namespace Application.Contracts.Services.Simulations
{
    public interface ISimulationCategoryCutService
    {
        Task<IReadOnlyList<SuggestedCategoryCutResponse>> GetByScenarioIdAsync(Guid userId, Guid scenarioId);
        Task<IReadOnlyList<SuggestedCategoryCutResponse>> CalculateOptimalCutsAsync(Guid userId, Guid monthlyPeriodId, decimal monthlyShortfall);
    }
}