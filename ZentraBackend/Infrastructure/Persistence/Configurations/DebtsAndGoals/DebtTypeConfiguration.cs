using Domain.Entities.DebtsAndGoals;
using Domain.ValueObjects.DebtsAndGoals.DebtType;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Infrastructure.Persistence.Configurations.DebtsAndGoals
{
    public class DebtTypeConfiguration : IEntityTypeConfiguration<DebtType>
    {
        public void Configure(EntityTypeBuilder<DebtType> builder)
        {
            builder.ToTable("debt_types");

            builder.HasKey(x => x.Id);

            builder.Property(x => x.Code)
                .HasConversion(v => v.Value, v => new DebtTypeCode(v))
                .HasMaxLength(30)
                .IsRequired();

            builder.HasIndex(x => x.Code)
                .IsUnique();

            builder.Property(x => x.Name)
                .HasConversion(v => v.Value, v => new DebtTypeName(v))
                .HasMaxLength(60)
                .IsRequired();

            builder.Property(x => x.RequiresAmortizationSchedule)
                .IsRequired();
        }
    }
}