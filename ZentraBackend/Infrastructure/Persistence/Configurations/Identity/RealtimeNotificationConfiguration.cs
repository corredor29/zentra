using Domain.Entities.Identity;
using Domain.ValueObjects.Identity.RealtimeNotification;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Infrastructure.Persistence.Configurations.Identity
{
    public class RealtimeNotificationConfiguration : IEntityTypeConfiguration<RealtimeNotification>
    {
        public void Configure(EntityTypeBuilder<RealtimeNotification> builder)
        {
            builder.ToTable("realtime_notifications");

            builder.HasKey(x => x.Id);

            builder.Property(x => x.EventType)
                .HasConversion(v => v.Value, v => new NotificationEventType(v))
                .HasMaxLength(60)
                .IsRequired();

            builder.Property(x => x.Title)
                .HasConversion(v => v.Value, v => new NotificationTitle(v))
                .HasMaxLength(120)
                .IsRequired();

            builder.Property(x => x.Message)
                .HasConversion(v => v.Value, v => new NotificationMessage(v))
                .HasMaxLength(500)
                .IsRequired();

            builder.Property(x => x.IsDeliveredViaSignalr)
                .IsRequired();

            builder.Property(x => x.IsRead)
                .IsRequired();

            builder.Property(x => x.CreatedAt)
                .IsRequired();

            builder.Property(x => x.ReadAt)
                .HasConversion(
                    v => v == null ? (System.DateTimeOffset?)null : v.Value,
                    v => v == null ? null : new ReadAt(v.Value));

            builder.HasOne(x => x.User)
                .WithMany()
                .HasForeignKey(x => x.UserId)
                .OnDelete(DeleteBehavior.Cascade);
        }
    }
}