using Domain.Entities.DebtsAndGoals;
using Domain.ValueObjects.DebtsAndGoals.SavingsGoal;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Infrastructure.Persistence.Configurations.DebtsAndGoals
{
    public class SavingsGoalConfiguration : IEntityTypeConfiguration<SavingsGoal>
    {
        public void Configure(EntityTypeBuilder<SavingsGoal> builder)
        {
            builder.ToTable("savings_goals");

            builder.HasKey(x => x.Id);

            builder.Property(x => x.ItemName)
                .HasConversion(v => v.Value, v => new GoalItemName(v))
                .HasMaxLength(150)
                .IsRequired();

            builder.Property(x => x.TotalTargetCost)
                .HasConversion(v => v.Value, v => new TotalTargetCost(v))
                .HasPrecision(18, 2)
                .IsRequired();

            builder.Property(x => x.DesiredPurchaseDate)
                .IsRequired();

            builder.Property(x => x.PriorityOrder)
                .HasConversion(v => v.Value, v => new PriorityOrder(v))
                .IsRequired();

            builder.Property(x => x.IsAchieved)
                .IsRequired();

            builder.Property(x => x.CreatedAt)
                .IsRequired();

            builder.HasOne(x => x.User)
                .WithMany()
                .HasForeignKey(x => x.UserId)
                .OnDelete(DeleteBehavior.Cascade);

            builder.HasOne(x => x.HoldingAccount)
                .WithMany()
                .HasForeignKey(x => x.HoldingAccountId)
                .OnDelete(DeleteBehavior.Restrict);
        }
    }
}