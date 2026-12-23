using Domain.Entities.Productivity;
using Domain.ValueObjects.Productivity.ActivitySchedule;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Infrastructure.Persistence.Configurations.Productivity
{
    public class ActivityScheduleConfiguration : IEntityTypeConfiguration<ActivitySchedule>
    {
        public void Configure(EntityTypeBuilder<ActivitySchedule> builder)
        {
            builder.ToTable("activity_schedules");

            builder.HasKey(x => x.ActivityId);

            builder.Property(x => x.WeekMondayDate)
                .IsRequired();

            builder.Property(x => x.DayOfWeek)
                .HasConversion(v => v.Value, v => new ScheduledDayOfWeek(v))
                .IsRequired();

            builder.Property(x => x.ListSortOrder)
                .HasConversion(v => v.Value, v => new ListSortOrder(v))
                .IsRequired();

            builder.Property(x => x.SpecificStartTime);

            builder.HasOne(x => x.Activity)
                .WithOne()
                .HasForeignKey<ActivitySchedule>(x => x.ActivityId)
                .OnDelete(DeleteBehavior.Cascade);
        }
    }
}