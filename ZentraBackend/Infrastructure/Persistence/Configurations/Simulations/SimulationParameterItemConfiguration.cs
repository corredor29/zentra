using Domain.Entities.Simulations;
using Domain.ValueObjects.Simulations.SimulationParameterItem;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Infrastructure.Persistence.Configurations.Simulations
{
    public class SimulationParameterItemConfiguration : IEntityTypeConfiguration<SimulationParameterItem>
    {
        public void Configure(EntityTypeBuilder<SimulationParameterItem> builder)
        {
            builder.ToTable("simulation_parameter_items");

            builder.HasKey(x => x.Id);

            builder.Property(x => x.ParameterKey)
                .HasConversion(v => v.Value, v => new ParameterKey(v))
                .HasMaxLength(60)
                .IsRequired();

            builder.HasIndex(x => new { x.ScenarioId, x.ParameterKey })
                .IsUnique();

            builder.Property(x => x.ParameterNumericValue)
                .HasConversion(v => v.Value, v => new ParameterNumericValue(v))
                .HasPrecision(18, 2)
                .IsRequired();

            builder.HasOne(x => x.Scenario)
                .WithMany()
                .HasForeignKey(x => x.ScenarioId)
                .OnDelete(DeleteBehavior.Cascade);
        }
    }
}