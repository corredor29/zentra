using Domain.Entities.Productivity;
using Domain.ValueObjects.Productivity.ActivityTag;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Infrastructure.Persistence.Configurations.Productivity
{
    public class ActivityTagConfiguration : IEntityTypeConfiguration<ActivityTag>
    {
        public void Configure(EntityTypeBuilder<ActivityTag> builder)
        {
            builder.ToTable("activity_tags");

            builder.HasKey(x => x.Id);

            builder.Property(x => x.Name)
                .HasConversion(v => v.Value, v => new TagName(v))
                .HasMaxLength(40)
                .IsRequired();

            builder.HasIndex(x => new { x.UserId, x.Name })
                .IsUnique();

            builder.Property(x => x.ColorHex)
                .HasConversion(v => v.Value, v => new TagColorHex(v))
                .HasMaxLength(7)
                .IsRequired();

            builder.HasOne(x => x.User)
                .WithMany()
                .HasForeignKey(x => x.UserId)
                .OnDelete(DeleteBehavior.Cascade);
        }
    }
}