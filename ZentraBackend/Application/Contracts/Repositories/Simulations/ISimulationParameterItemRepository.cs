using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using Application.Contracts.Repositories.Common;
using Domain.Entities.Simulations;

namespace Application.Contracts.Repositories.Simulations
{
    public interface ISimulationParameterItemRepository : IRepository<SimulationParameterItem>
    {
        Task<IReadOnlyList<SimulationParameterItem>> GetByScenarioIdAsync(Guid scenarioId);
        Task AddRangeAsync(IEnumerable<SimulationParameterItem> parameters);
    }
}