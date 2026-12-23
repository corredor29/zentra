using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using Application.Contracts.Repositories.Common;
using Domain.Entities.Simulations;

namespace Application.Contracts.Repositories.Simulations
{
    public interface ISimulationScenarioRepository : IRepository<SimulationScenario>
    {
        Task<IReadOnlyList<SimulationScenario>> GetByMonthlyPeriodIdAsync(Guid monthlyPeriodId);
    }
}