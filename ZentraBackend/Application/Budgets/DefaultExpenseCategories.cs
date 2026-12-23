using System.Collections.Generic;

namespace Application.Budgets
{
    /// <summary>
    /// Default per-user expense categories seeded when a user has none.
    /// GroupName must match seeded category_groups.Name values.
    /// </summary>
    public static class DefaultExpenseCategories
    {
        public sealed record Spec(string GroupName, string Name, string ColorHex, string IconName);

        public static IReadOnlyList<Spec> All { get; } = new Spec[]
        {
            new("Necesidades Fijas", "Alimentación", "#22C55E", "cart"),
            new("Necesidades Fijas", "Transporte", "#3B82F6", "bus"),
            new("Necesidades Fijas", "Vivienda", "#8B5CF6", "home"),
            new("Necesidades Fijas", "Servicios", "#F59E0B", "bulb"),
            new("Necesidades Fijas", "Salud", "#EF4444", "health"),
            new("Necesidades Fijas", "Educación", "#06B6D4", "book"),
            new("Gustos y Estilo de Vida", "Entretenimiento", "#EC4899", "fun"),
            new("Gustos y Estilo de Vida", "Ropa", "#A855F7", "shirt"),
            new("Gustos y Estilo de Vida", "Otros", "#64748B", "tag"),
            new("Ahorro y Abono a Deudas", "Ahorro", "#10B981", "piggy"),
        };
    }
}
