using System;
using Domain.Common;
using Domain.ValueObjects.DebtsAndGoals.DebtType;

namespace Domain.Entities.DebtsAndGoals
{
    public class DebtType : BaseEntity
    {
        public DebtTypeCode Code { get; private set; } = null!;
        public DebtTypeName Name { get; private set; } = null!;
        public bool RequiresAmortizationSchedule { get; private set; }

        private DebtType() { }

        public DebtType(DebtTypeCode code, DebtTypeName name, bool requiresAmortizationSchedule = true)
        {
            Code = code ?? throw new ArgumentNullException(nameof(code));
            Name = name ?? throw new ArgumentNullException(nameof(name));
            RequiresAmortizationSchedule = requiresAmortizationSchedule;
        }
    }
}