using Domain.Entities.Productivity;
using Domain.ValueObjects.Productivity.ActivitySubtask;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Infrastructure.Persistence.Configurations.Productivity
{
    public class ActivitySubtaskConfiguration : IEntityTypeConfiguration<ActivitySubtask>
    {
        public void Configure(EntityTypeBuilder<ActivitySubtask> builder)
        {
            builder.ToTable("activity_subtasks");

            builder.HasKey(x => x.Id);

            builder.Property(x => x.StepOrder)
                .HasConversion(v => v.Value, v => new StepOrder(v))
                .IsRequired();

            builder.Property(x => x.Description)
                .HasConversion(v => v.Value, v => new SubtaskDescription(v))
                .HasMaxLength(200)
                .IsRequired();

            builder.Property(x => x.IsDone)
                .IsRequired();

            builder.HasOne(x => x.Activity)
                .WithMany()
                .HasForeignKey(x => x.ActivityId)
                .OnDelete(DeleteBehavior.Cascade);
        }
    }
}