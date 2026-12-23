using Domain.Entities.Simulations;
using Domain.ValueObjects.Simulations.SimulationScenario;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Infrastructure.Persistence.Configurations.Simulations
{
    public class SimulationScenarioConfiguration : IEntityTypeConfiguration<SimulationScenario>
    {
        public void Configure(EntityTypeBuilder<SimulationScenario> builder)
        {
            builder.ToTable("simulation_scenarios");

            builder.HasKey(x => x.Id);

            builder.Property(x => x.Title)
                .HasConversion(v => v.Value, v => new ScenarioTitle(v))
                .HasMaxLength(120)
                .IsRequired();

            builder.Property(x => x.TargetAmount)
                .HasConversion(v => v.Value, v => new ScenarioTargetAmount(v))
                .HasPrecision(18, 2)
                .IsRequired();

            builder.Property(x => x.SimulatedMonths)
                .HasConversion(v => v.Value, v => new SimulatedMonths(v))
                .IsRequired();

            builder.Property(x => x.RequiredMonthlySaving)
                .HasConversion(v => v.Value, v => new RequiredMonthlySaving(v))
                .HasPrecision(18, 2)
                .IsRequired();

            builder.Property(x => x.IsViableWithoutCuts)
                .IsRequired();

            builder.Property(x => x.CreatedAt)
                .IsRequired();

            builder.HasOne(x => x.MonthlyPeriod)
                .WithMany()
                .HasForeignKey(x => x.MonthlyPeriodId)
                .OnDelete(DeleteBehavior.Cascade);
        }
    }
}