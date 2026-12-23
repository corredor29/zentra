using Domain.Entities.Budgets;
using Domain.ValueObjects.Budgets.MonthlyPeriod;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Infrastructure.Persistence.Configurations.Budgets
{
    public class MonthlyPeriodConfiguration : IEntityTypeConfiguration<MonthlyPeriod>
    {
        public void Configure(EntityTypeBuilder<MonthlyPeriod> builder)
        {
            builder.ToTable("monthly_periods");

            builder.HasKey(x => x.Id);

            builder.Property(x => x.Year)
                .HasConversion(v => v.Value, v => new PeriodYear(v))
                .IsRequired();

            builder.Property(x => x.Month)
                .HasConversion(v => v.Value, v => new PeriodMonth(v))
                .IsRequired();

            builder.HasIndex(x => new { x.UserId, x.Year, x.Month })
                .IsUnique();

            builder.Property(x => x.DailyMaxWorkMinutes)
                .HasConversion(v => v.Value, v => new DailyMaxWorkMinutes(v))
                .IsRequired();

            builder.Property(x => x.IsClosed)
                .IsRequired();

            builder.Property(x => x.CreatedAt)
                .IsRequired();

            builder.HasOne(x => x.User)
                .WithMany()
                .HasForeignKey(x => x.UserId)
                .OnDelete(DeleteBehavior.Cascade);
        }
    }
}