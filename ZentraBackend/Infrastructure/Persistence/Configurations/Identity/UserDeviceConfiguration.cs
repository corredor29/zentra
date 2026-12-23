using Domain.Entities.Identity;
using Domain.ValueObjects.Identity.UserDevice;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Infrastructure.Persistence.Configurations.Identity
{
    public class UserDeviceConfiguration : IEntityTypeConfiguration<UserDevice>
    {
        public void Configure(EntityTypeBuilder<UserDevice> builder)
        {
            builder.ToTable("user_devices");

            builder.HasKey(x => x.Id);

            builder.Property(x => x.DeviceName)
                .HasConversion(v => v.Value, v => new DeviceName(v))
                .HasMaxLength(100)
                .IsRequired();

            builder.Property(x => x.DevicePlatform)
                .HasConversion(v => v.Value, v => new DevicePlatform(v))
                .HasMaxLength(30)
                .IsRequired();

            builder.Property(x => x.DeviceIdentifier)
                .HasConversion(v => v.Value, v => new DeviceIdentifier(v))
                .HasMaxLength(150)
                .IsRequired();

            builder.HasIndex(x => new { x.UserId, x.DeviceIdentifier })
                .IsUnique();

            builder.Property(x => x.WebhookSecretHash)
                .HasConversion(
                    v => v == null ? null : v.Value,
                    v => v == null ? null : new WebhookSecretHash(v))
                .HasMaxLength(255);

            builder.Property(x => x.IsAuthorized)
                .IsRequired();

            builder.Property(x => x.LastActiveAt)
                .IsRequired();

            builder.HasOne(x => x.User)
                .WithMany()
                .HasForeignKey(x => x.UserId)
                .OnDelete(DeleteBehavior.Cascade);
        }
    }
}