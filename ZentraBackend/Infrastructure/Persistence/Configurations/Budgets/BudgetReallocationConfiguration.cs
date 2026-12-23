using Domain.Entities.Budgets;
using Domain.ValueObjects.Budgets.BudgetReallocation;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Infrastructure.Persistence.Configurations.Budgets
{
    public class BudgetReallocationConfiguration : IEntityTypeConfiguration<BudgetReallocation>
    {
        public void Configure(EntityTypeBuilder<BudgetReallocation> builder)
        {
            builder.ToTable("budget_reallocations");

            builder.HasKey(x => x.Id);

            builder.Property(x => x.MovedAmount)
                .HasConversion(v => v.Value, v => new MovedAmount(v))
                .HasPrecision(18, 2)
                .IsRequired();

            builder.Property(x => x.Reason)
                .HasConversion(v => v.Value, v => new ReallocationReason(v))
                .HasMaxLength(150)
                .IsRequired();

            builder.Property(x => x.ReallocatedAt)
                .IsRequired();

            builder.HasOne(x => x.FromCategoryBudget)
                .WithMany()
                .HasForeignKey(x => x.FromCategoryBudgetId)
                .OnDelete(DeleteBehavior.Restrict);

            builder.HasOne(x => x.ToCategoryBudget)
                .WithMany()
                .HasForeignKey(x => x.ToCategoryBudgetId)
                .OnDelete(DeleteBehavior.Restrict);
        }
    }
}