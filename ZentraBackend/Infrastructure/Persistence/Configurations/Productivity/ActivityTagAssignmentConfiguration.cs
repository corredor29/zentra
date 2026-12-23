using Domain.Entities.Productivity;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Infrastructure.Persistence.Configurations.Productivity
{
    public class ActivityTagAssignmentConfiguration : IEntityTypeConfiguration<ActivityTagAssignment>
    {
        public void Configure(EntityTypeBuilder<ActivityTagAssignment> builder)
        {
            builder.ToTable("activity_tag_assignments");

            builder.HasKey(x => new { x.ActivityId, x.TagId });

            builder.HasOne(x => x.Activity)
                .WithMany()
                .HasForeignKey(x => x.ActivityId)
                .OnDelete(DeleteBehavior.Cascade);

            builder.HasOne(x => x.Tag)
                .WithMany()
                .HasForeignKey(x => x.TagId)
                .OnDelete(DeleteBehavior.Cascade);
        }
    }
}