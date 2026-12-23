using System;

namespace Domain.Exceptions;

public class BudgetOverdraftException : DomainException
{
    public BudgetOverdraftException(Guid categoryBudgetId, string categoryName, decimal excess)
        : base($"El gasto supera el presupuesto de '{categoryName}' en ${excess:N0}. Reasigna saldo desde otra categoría para cubrirlo.")
    {
        CategoryBudgetId = categoryBudgetId;
        Excess = excess;
    }

    public Guid CategoryBudgetId { get; }
    public decimal Excess { get; }
}
