using Domain.Entities.Identity;
using Domain.ValueObjects.Identity.SignalrConnection;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Infrastructure.Persistence.Configurations.Identity
{
    public class SignalrConnectionConfiguration : IEntityTypeConfiguration<SignalrConnection>
    {
        public void Configure(EntityTypeBuilder<SignalrConnection> builder)
        {
            builder.ToTable("signalr_connections");

            builder.HasKey(x => x.ConnectionId);

            builder.Property(x => x.ConnectionId)
                .HasConversion(v => v.Value, v => new ConnectionId(v))
                .HasMaxLength(100)
                .IsRequired();

            builder.Property(x => x.ConnectedAt)
                .IsRequired();

            builder.HasOne(x => x.User)
                .WithMany()
                .HasForeignKey(x => x.UserId)
                .OnDelete(DeleteBehavior.Cascade);

            builder.HasOne(x => x.UserDevice)
                .WithMany()
                .HasForeignKey(x => x.UserDeviceId)
                .OnDelete(DeleteBehavior.SetNull);
        }
    }
}