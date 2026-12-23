using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Application.Contracts.Repositories.Simulations;
using Domain.Entities.Simulations;
using Microsoft.EntityFrameworkCore;

namespace Infrastructure.Persistence.Repositories.Simulations
{
    public class SimulationCategoryCutRepository : ISimulationCategoryCutRepository
    {
        private readonly ZentraDbContext _context;

        public SimulationCategoryCutRepository(ZentraDbContext context)
        {
            _context = context;
        }

        public async Task<IReadOnlyList<SimulationCategoryCut>> GetByScenarioIdAsync(Guid scenarioId)
        {
            return await _context.SimulationCategoryCuts
                .AsNoTracking()
                .Include(c => c.CategoryBudget)
                .Where(c => c.ScenarioId == scenarioId)
                .ToListAsync();
        }

        public async Task AddRangeAsync(IEnumerable<SimulationCategoryCut> cuts)
        {
            await _context.SimulationCategoryCuts.AddRangeAsync(cuts);
        }
    }
}