using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Application.Contracts.Repositories.Simulations;
using Domain.Entities.Simulations;
using Infrastructure.Persistence.Repositories.Common;
using Microsoft.EntityFrameworkCore;

namespace Infrastructure.Persistence.Repositories.Simulations
{
    public class SimulationParameterItemRepository : Repository<SimulationParameterItem>, ISimulationParameterItemRepository
    {
        public SimulationParameterItemRepository(ZentraDbContext context) : base(context)
        {
        }

        public async Task<IReadOnlyList<SimulationParameterItem>> GetByScenarioIdAsync(Guid scenarioId)
        {
            return await _dbSet
                .AsNoTracking()
                .Where(p => p.ScenarioId == scenarioId)
                .ToListAsync();
        }

        public async Task AddRangeAsync(IEnumerable<SimulationParameterItem> parameters)
        {
            await _dbSet.AddRangeAsync(parameters);
        }
    }
}