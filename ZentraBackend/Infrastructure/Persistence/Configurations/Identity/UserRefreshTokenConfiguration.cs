using Domain.Entities.Identity;
using Domain.ValueObjects.Identity.UserRefreshToken;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Infrastructure.Persistence.Configurations.Identity
{
    public class UserRefreshTokenConfiguration : IEntityTypeConfiguration<UserRefreshToken>
    {
        public void Configure(EntityTypeBuilder<UserRefreshToken> builder)
        {
            builder.ToTable("user_refresh_tokens");

            builder.HasKey(x => x.Id);

            builder.Property(x => x.TokenHash)
                .HasConversion(v => v.Value, v => new TokenHash(v))
                .HasMaxLength(128)
                .IsRequired();

            builder.HasIndex(x => x.TokenHash)
                .IsUnique();

            builder.Property(x => x.JwtId)
                .HasConversion(v => v.Value, v => new JwtId(v))
                .HasMaxLength(100)
                .IsRequired();

            builder.Property(x => x.ExpiresAt)
                .HasConversion(v => v.Value, v => new ExpiresAt(v))
                .IsRequired();

            builder.Property(x => x.IsRevoked)
                .IsRequired();

            builder.Property(x => x.ReplacedByTokenHash)
                .HasConversion(
                    v => v == null ? null : v.Value,
                    v => v == null ? null : new TokenHash(v))
                .HasMaxLength(128);

            builder.Property(x => x.CreatedAt)
                .IsRequired();

            builder.HasOne(x => x.User)
                .WithMany()
                .HasForeignKey(x => x.UserId)
                .OnDelete(DeleteBehavior.Cascade);

            builder.HasOne(x => x.UserDevice)
                .WithMany()
                .HasForeignKey(x => x.UserDeviceId)
                .OnDelete(DeleteBehavior.Cascade);
        }
    }
}