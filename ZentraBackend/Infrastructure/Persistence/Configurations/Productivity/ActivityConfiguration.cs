using Domain.Entities.Productivity;
using Domain.ValueObjects.Productivity.Activity;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Infrastructure.Persistence.Configurations.Productivity
{
    public class ActivityConfiguration : IEntityTypeConfiguration<Activity>
    {
        public void Configure(EntityTypeBuilder<Activity> builder)
        {
            builder.ToTable("activities");

            builder.HasKey(x => x.Id);

            builder.Property(x => x.Title)
                .HasConversion(v => v.Value, v => new ActivityTitle(v))
                .HasMaxLength(150)
                .IsRequired();

            builder.Property(x => x.DetailedNotes)
                .HasConversion(v => v.Value, v => new DetailedNotes(v))
                .HasMaxLength(2000)
                .IsRequired();

            builder.Property(x => x.EstimatedDurationMinutes)
                .HasConversion(v => v.Value, v => new EstimatedDurationMinutes(v))
                .IsRequired();

            builder.Property(x => x.CognitiveLoadLevel)
                .HasConversion(v => v.Value, v => new CognitiveLoadLevel(v))
                .IsRequired();

            builder.Property(x => x.IsCompleted)
                .IsRequired();

            builder.Property(x => x.CreatedAt)
                .IsRequired();

            builder.HasOne(x => x.User)
                .WithMany()
                .HasForeignKey(x => x.UserId)
                .OnDelete(DeleteBehavior.Cascade);
        }
    }
}