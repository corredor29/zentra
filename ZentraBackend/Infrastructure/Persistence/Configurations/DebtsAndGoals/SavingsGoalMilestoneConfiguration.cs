using Domain.Entities.DebtsAndGoals;
using Domain.ValueObjects.DebtsAndGoals.SavingsGoalMilestone;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Infrastructure.Persistence.Configurations.DebtsAndGoals
{
    public class SavingsGoalMilestoneConfiguration : IEntityTypeConfiguration<SavingsGoalMilestone>
    {
        public void Configure(EntityTypeBuilder<SavingsGoalMilestone> builder)
        {
            builder.ToTable("savings_goal_milestones");

            builder.HasKey(x => x.Id);

            builder.Property(x => x.MilestoneName)
                .HasConversion(v => v.Value, v => new MilestoneName(v))
                .HasMaxLength(80)
                .IsRequired();

            builder.Property(x => x.TargetAmount)
                .HasConversion(v => v.Value, v => new MilestoneTargetAmount(v))
                .HasPrecision(18, 2)
                .IsRequired();

            builder.Property(x => x.ReachedAt);

            builder.HasOne(x => x.SavingsGoal)
                .WithMany()
                .HasForeignKey(x => x.SavingsGoalId)
                .OnDelete(DeleteBehavior.Cascade);
        }
    }
}