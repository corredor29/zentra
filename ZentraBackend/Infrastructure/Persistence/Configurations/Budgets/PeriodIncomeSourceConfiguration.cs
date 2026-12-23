using Domain.Entities.Budgets;
using Domain.ValueObjects.Budgets.PeriodIncomeSource;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Infrastructure.Persistence.Configurations.Budgets
{
    public class PeriodIncomeSourceConfiguration : IEntityTypeConfiguration<PeriodIncomeSource>
    {
        public void Configure(EntityTypeBuilder<PeriodIncomeSource> builder)
        {
            builder.ToTable("period_income_sources");

            builder.HasKey(x => x.Id);

            builder.Property(x => x.SourceName)
                .HasConversion(v => v.Value, v => new IncomeSourceName(v))
                .HasMaxLength(100)
                .IsRequired();

            builder.Property(x => x.ExpectedAmount)
                .HasConversion(v => v.Value, v => new ExpectedIncomeAmount(v))
                .HasPrecision(18, 2)
                .IsRequired();

            builder.Property(x => x.ExpectedDay)
                .HasConversion(v => v.Value, v => new ExpectedDay(v))
                .IsRequired();

            builder.Property(x => x.IsConfirmed)
                .IsRequired();

            builder.HasOne(x => x.MonthlyPeriod)
                .WithMany()
                .HasForeignKey(x => x.MonthlyPeriodId)
                .OnDelete(DeleteBehavior.Cascade);

            builder.HasOne(x => x.TargetAccount)
                .WithMany()
                .HasForeignKey(x => x.TargetAccountId)
                .OnDelete(DeleteBehavior.Restrict);
        }
    }
}