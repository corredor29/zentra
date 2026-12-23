using System;
using Domain.Common;
using Domain.ValueObjects.Simulations.SimulationParameterItem;

namespace Domain.Entities.Simulations
{
    public class SimulationParameterItem : BaseEntity
    {
        public Guid ScenarioId { get; private set; }
        public ParameterKey ParameterKey { get; private set; } = null!;
        public ParameterNumericValue ParameterNumericValue { get; private set; } = null!;

        public SimulationScenario Scenario { get; private set; } = null!;

        private SimulationParameterItem() { }

        public SimulationParameterItem(
            Guid scenarioId,
            ParameterKey parameterKey,
            ParameterNumericValue parameterNumericValue)
        {
            if (scenarioId == Guid.Empty)
                throw new ArgumentException("ScenarioId cannot be empty.", nameof(scenarioId));

            ScenarioId = scenarioId;
            ParameterKey = parameterKey ?? throw new ArgumentNullException(nameof(parameterKey));
            ParameterNumericValue = parameterNumericValue ?? throw new ArgumentNullException(nameof(parameterNumericValue));
        }
    }
}