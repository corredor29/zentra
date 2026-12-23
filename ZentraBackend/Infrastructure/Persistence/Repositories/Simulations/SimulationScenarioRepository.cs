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
    public class SimulationScenarioRepository : Repository<SimulationScenario>, ISimulationScenarioRepository
    {
        public SimulationScenarioRepository(ZentraDbContext context) : base(context)
        {
        }

        public async Task<IReadOnlyList<SimulationScenario>> GetByMonthlyPeriodIdAsync(Guid monthlyPeriodId)
        {
            return await _dbSet
                .AsNoTracking()
                .Where(s => s.MonthlyPeriodId == monthlyPeriodId)
                .OrderByDescending(s => s.CreatedAt)
                .ToListAsync();
        }
    }
}