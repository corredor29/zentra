using Domain.Entities.Budgets;
using Domain.ValueObjects.Budgets.CategoryBudget;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Infrastructure.Persistence.Configurations.Budgets
{
    public class CategoryBudgetConfiguration : IEntityTypeConfiguration<CategoryBudget>
    {
        public void Configure(EntityTypeBuilder<CategoryBudget> builder)
        {
            builder.ToTable("category_budgets");

            builder.HasKey(x => x.Id);

            builder.HasIndex(x => new { x.MonthlyPeriodId, x.CategoryId })
                .IsUnique();

            builder.Property(x => x.InitialAssignedLimit)
                .HasConversion(v => v.Value, v => new InitialAssignedLimit(v))
                .HasPrecision(18, 2)
                .IsRequired();

            builder.Property(x => x.AlertThresholdPercent)
                .HasConversion(v => v.Value, v => new AlertThresholdPercent(v))
                .IsRequired();

            builder.HasOne(x => x.MonthlyPeriod)
                .WithMany()
                .HasForeignKey(x => x.MonthlyPeriodId)
                .OnDelete(DeleteBehavior.Cascade);

            builder.HasOne(x => x.Category)
                .WithMany()
                .HasForeignKey(x => x.CategoryId)
                .OnDelete(DeleteBehavior.Restrict);
        }
    }
}