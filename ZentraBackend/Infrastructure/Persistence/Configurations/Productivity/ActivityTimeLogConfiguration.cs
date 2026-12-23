using Domain.Entities.Productivity;
using Domain.ValueObjects.Productivity.ActivityTimeLog;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Infrastructure.Persistence.Configurations.Productivity
{
    public class ActivityTimeLogConfiguration : IEntityTypeConfiguration<ActivityTimeLog>
    {
        public void Configure(EntityTypeBuilder<ActivityTimeLog> builder)
        {
            builder.ToTable("activity_time_logs");

            builder.HasKey(x => x.Id);

            builder.Property(x => x.StartedAt)
                .IsRequired();

            builder.Property(x => x.EndedAt)
                .IsRequired();

            builder.Property(x => x.ActualMinutes)
                .HasConversion(v => v.Value, v => new ActualMinutes(v))
                .IsRequired();

            builder.HasOne(x => x.Activity)
                .WithMany()
                .HasForeignKey(x => x.ActivityId)
                .OnDelete(DeleteBehavior.Cascade);
        }
    }
}