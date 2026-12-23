using Domain.Entities.Transactions;
using Domain.ValueObjects.Transactions.MobileNotificationLog;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Infrastructure.Persistence.Configurations.Transactions
{
    public class MobileNotificationLogConfiguration : IEntityTypeConfiguration<MobileNotificationLog>
    {
        public void Configure(EntityTypeBuilder<MobileNotificationLog> builder)
        {
            builder.ToTable("mobile_notification_logs");

            builder.HasKey(x => x.Id);

            builder.Property(x => x.ClientEventId)
                .HasMaxLength(MobileNotificationLog.MaxClientEventIdLength);

            builder.HasIndex(x => new { x.UserDeviceId, x.ClientEventId })
                .IsUnique()
                .HasFilter("client_event_id IS NOT NULL");

            builder.Property(x => x.RawNotificationText)
                .HasConversion(v => v.Value, v => new RawNotificationText(v))
                .HasMaxLength(1000)
                .IsRequired();

            builder.Property(x => x.ExtractedAmount)
                .HasConversion(v => v.Value, v => new ExtractedAmount(v))
                .HasPrecision(18, 2)
                .IsRequired();

            builder.Property(x => x.ExtractedMerchantName)
                .HasConversion(v => v.Value, v => new ExtractedMerchantName(v))
                .HasMaxLength(150)
                .IsRequired();

            builder.Property(x => x.IsReconciled)
                .IsRequired();

            builder.Property(x => x.CapturedAt)
                .IsRequired();

            builder.HasOne(x => x.UserDevice)
                .WithMany()
                .HasForeignKey(x => x.UserDeviceId)
                .OnDelete(DeleteBehavior.Cascade);

            builder.HasOne(x => x.MatchedRule)
                .WithMany()
                .HasForeignKey(x => x.MatchedRuleId)
                .OnDelete(DeleteBehavior.SetNull);

            builder.HasOne(x => x.GeneratedTransaction)
                .WithMany()
                .HasForeignKey(x => x.GeneratedTransactionId)
                .OnDelete(DeleteBehavior.SetNull);
        }
    }
}