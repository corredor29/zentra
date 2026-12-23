using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using Domain.Entities.Simulations;

namespace Application.Contracts.Services.Simulations
{
    public interface ISimulationParameterItemService
    {
        Task<IReadOnlyList<SimulationParameterItem>> GetByScenarioIdAsync(Guid userId, Guid scenarioId);
        Task SaveParametersAsync(Guid scenarioId, IDictionary<string, decimal> parameters);
    }
}