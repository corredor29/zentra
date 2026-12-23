using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Application.Contracts.Repositories.Common;
using Application.Contracts.Services.Simulations;
using Domain.Entities.Simulations;
using Domain.ValueObjects.Simulations.SimulationParameterItem;

namespace Application.Services.Simulations
{
    public class SimulationParameterItemService : ISimulationParameterItemService
    {
        private readonly IUnitOfWork _unitOfWork;

        public SimulationParameterItemService(IUnitOfWork unitOfWork)
        {
            _unitOfWork = unitOfWork;
        }

        public async Task<IReadOnlyList<SimulationParameterItem>> GetByScenarioIdAsync(Guid userId, Guid scenarioId)
        {
            var scenario = await _unitOfWork.SimulationScenarios.GetByIdAsync(scenarioId);
            if (scenario is null)
                return Array.Empty<SimulationParameterItem>();

            var period = await _unitOfWork.MonthlyPeriods.GetByIdAsync(scenario.MonthlyPeriodId);
            if (period is null || period.UserId != userId)
                return Array.Empty<SimulationParameterItem>();

            return await _unitOfWork.SimulationParameterItems.GetByScenarioIdAsync(scenarioId);
        }

        public async Task SaveParametersAsync(Guid scenarioId, IDictionary<string, decimal> parameters)
        {
            if (parameters is null || parameters.Count == 0)
                return;

            var items = parameters.Select(kvp => new SimulationParameterItem(
                scenarioId,
                new ParameterKey(kvp.Key),
                new ParameterNumericValue(kvp.Value)
            )).ToList();

            await _unitOfWork.SimulationParameterItems.AddRangeAsync(items);
            await _unitOfWork.SaveChangesAsync();
        }
    }
}