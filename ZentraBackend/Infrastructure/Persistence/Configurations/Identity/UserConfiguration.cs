using Domain.Entities.Identity;
using Domain.ValueObjects.Identity.User;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Infrastructure.Persistence.Configurations.Identity
{
    public class UserConfiguration : IEntityTypeConfiguration<User>
    {
        public void Configure(EntityTypeBuilder<User> builder)
        {
            builder.ToTable("users");

            builder.HasKey(x => x.Id);

            builder.Property(x => x.Email)
                .HasConversion(v => v.Value, v => new Email(v))
                .HasMaxLength(150)
                .IsRequired();

            builder.HasIndex(x => x.Email)
                .IsUnique();

            builder.Property(x => x.PasswordHash)
                .HasConversion(v => v.Value, v => new PasswordHash(v))
                .HasMaxLength(255)
                .IsRequired();

            builder.Property(x => x.FullName)
                .HasConversion(v => v.Value, v => new FullName(v))
                .HasMaxLength(120)
                .IsRequired();

            builder.Property(x => x.PreferredCurrency)
                .HasConversion(v => v.Value, v => new PreferredCurrency(v))
                .HasMaxLength(3)
                .IsRequired();

            builder.Property(x => x.TimezoneId)
                .HasConversion(v => v.Value, v => new TimezoneId(v))
                .HasMaxLength(60)
                .IsRequired();

            builder.Property(x => x.IsActive)
                .IsRequired();

            builder.Property(x => x.CreatedAt)
                .IsRequired();
        }
    }
}