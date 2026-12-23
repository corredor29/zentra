using System;
using Domain.Common;
using Domain.Entities.Budgets;
using Domain.ValueObjects.Simulations.SimulationScenario;

namespace Domain.Entities.Simulations
{
    public class SimulationScenario : BaseEntity
    {
        public Guid MonthlyPeriodId { get; private set; }
        public ScenarioTitle Title { get; private set; } = null!;
        public ScenarioTargetAmount TargetAmount { get; private set; } = null!;
        public SimulatedMonths SimulatedMonths { get; private set; } = null!;
        public RequiredMonthlySaving RequiredMonthlySaving { get; private set; } = null!;
        public bool IsViableWithoutCuts { get; private set; }
        public DateTimeOffset CreatedAt { get; private set; }

        public MonthlyPeriod MonthlyPeriod { get; private set; } = null!;

        private SimulationScenario() { }

        public SimulationScenario(
            Guid monthlyPeriodId,
            ScenarioTitle title,
            ScenarioTargetAmount targetAmount,
            SimulatedMonths simulatedMonths,
            RequiredMonthlySaving requiredMonthlySaving,
            bool isViableWithoutCuts)
        {
            if (monthlyPeriodId == Guid.Empty)
                throw new ArgumentException("MonthlyPeriodId cannot be empty.", nameof(monthlyPeriodId));

            MonthlyPeriodId = monthlyPeriodId;
            Title = title ?? throw new ArgumentNullException(nameof(title));
            TargetAmount = targetAmount ?? throw new ArgumentNullException(nameof(targetAmount));
            SimulatedMonths = simulatedMonths ?? throw new ArgumentNullException(nameof(simulatedMonths));
            RequiredMonthlySaving = requiredMonthlySaving ?? throw new ArgumentNullException(nameof(requiredMonthlySaving));
            IsViableWithoutCuts = isViableWithoutCuts;
            CreatedAt = DateTimeOffset.UtcNow;
        }
    }
}