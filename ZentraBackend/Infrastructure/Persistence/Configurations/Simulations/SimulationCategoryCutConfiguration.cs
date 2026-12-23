using Domain.Entities.Simulations;
using Domain.ValueObjects.Simulations.SimulationCategoryCut;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Infrastructure.Persistence.Configurations.Simulations
{
    public class SimulationCategoryCutConfiguration : IEntityTypeConfiguration<SimulationCategoryCut>
    {
        public void Configure(EntityTypeBuilder<SimulationCategoryCut> builder)
        {
            builder.ToTable("simulation_category_cuts");

            builder.HasKey(x => new { x.ScenarioId, x.CategoryBudgetId });

            builder.Property(x => x.SuggestedCutAmount)
                .HasConversion(v => v.Value, v => new SuggestedCutAmount(v))
                .HasPrecision(18, 2)
                .IsRequired();

            builder.HasOne(x => x.Scenario)
                .WithMany()
                .HasForeignKey(x => x.ScenarioId)
                .OnDelete(DeleteBehavior.Cascade);

            builder.HasOne(x => x.CategoryBudget)
                .WithMany()
                .HasForeignKey(x => x.CategoryBudgetId)
                .OnDelete(DeleteBehavior.Cascade);
        }
    }
}