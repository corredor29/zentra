using System;
using Domain.Entities.Budgets;
using Domain.ValueObjects.Simulations.SimulationCategoryCut;

namespace Domain.Entities.Simulations
{
    public class SimulationCategoryCut
    {
        public Guid ScenarioId { get; private set; }
        public Guid CategoryBudgetId { get; private set; }
        public SuggestedCutAmount SuggestedCutAmount { get; private set; } = null!;

        public SimulationScenario Scenario { get; private set; } = null!;
        public CategoryBudget CategoryBudget { get; private set; } = null!;

        private SimulationCategoryCut() { }

        public SimulationCategoryCut(
            Guid scenarioId,
            Guid categoryBudgetId,
            SuggestedCutAmount suggestedCutAmount)
        {
            if (scenarioId == Guid.Empty)
                throw new ArgumentException("ScenarioId cannot be empty.", nameof(scenarioId));
            if (categoryBudgetId == Guid.Empty)
                throw new ArgumentException("CategoryBudgetId cannot be empty.", nameof(categoryBudgetId));

            ScenarioId = scenarioId;
            CategoryBudgetId = categoryBudgetId;
            SuggestedCutAmount = suggestedCutAmount ?? throw new ArgumentNullException(nameof(suggestedCutAmount));
        }
    }
}