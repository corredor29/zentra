using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using Domain.Entities.Simulations;

namespace Application.Contracts.Repositories.Simulations
{
    public interface ISimulationCategoryCutRepository
    {
        Task<IReadOnlyList<SimulationCategoryCut>> GetByScenarioIdAsync(Guid scenarioId);
        Task AddRangeAsync(IEnumerable<SimulationCategoryCut> cuts);
    }
}