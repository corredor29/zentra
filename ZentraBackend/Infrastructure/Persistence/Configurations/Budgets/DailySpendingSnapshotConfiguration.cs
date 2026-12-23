using Domain.Entities.Budgets;
using Domain.ValueObjects.Budgets.DailySpendingSnapshot;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Infrastructure.Persistence.Configurations.Budgets
{
    public class DailySpendingSnapshotConfiguration : IEntityTypeConfiguration<DailySpendingSnapshot>
    {
        public void Configure(EntityTypeBuilder<DailySpendingSnapshot> builder)
        {
            builder.ToTable("daily_spending_snapshots");

            builder.HasKey(x => x.Id);

            builder.HasIndex(x => new { x.MonthlyPeriodId, x.SnapshotDate })
                .IsUnique();

            builder.Property(x => x.SnapshotDate)
                .IsRequired();

            builder.Property(x => x.CalculatedDailyLimit)
                .HasConversion(v => v.Value, v => new CalculatedDailyLimit(v))
                .HasPrecision(18, 2)
                .IsRequired();

            builder.Property(x => x.ActualSpentThatDay)
                .HasConversion(v => v.Value, v => new ActualSpentAmount(v))
                .HasPrecision(18, 2)
                .IsRequired();

            builder.Property(x => x.CommittedInPlanner)
                .HasConversion(v => v.Value, v => new CommittedPlannerAmount(v))
                .HasPrecision(18, 2)
                .IsRequired();

            builder.HasOne(x => x.MonthlyPeriod)
                .WithMany()
                .HasForeignKey(x => x.MonthlyPeriodId)
                .OnDelete(DeleteBehavior.Cascade);
        }
    }
}