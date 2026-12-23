using Domain.Entities.Budgets;
using Domain.ValueObjects.Budgets.Category;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Infrastructure.Persistence.Configurations.Budgets
{
    public class CategoryConfiguration : IEntityTypeConfiguration<Category>
    {
        public void Configure(EntityTypeBuilder<Category> builder)
        {
            builder.ToTable("categories");

            builder.HasKey(x => x.Id);

            builder.Property(x => x.Name)
                .HasConversion(v => v.Value, v => new CategoryName(v))
                .HasMaxLength(80)
                .IsRequired();

            builder.HasIndex(x => new { x.UserId, x.Name })
                .IsUnique();

            builder.Property(x => x.ColorHex)
                .HasConversion(v => v.Value, v => new ColorHex(v))
                .HasMaxLength(7)
                .IsRequired();

            builder.Property(x => x.IconName)
                .HasConversion(v => v.Value, v => new IconName(v))
                .HasMaxLength(50)
                .IsRequired();

            builder.Property(x => x.IsActive)
                .IsRequired();

            builder.HasOne(x => x.User)
                .WithMany()
                .HasForeignKey(x => x.UserId)
                .OnDelete(DeleteBehavior.Cascade);

            builder.HasOne(x => x.CategoryGroup)
                .WithMany()
                .HasForeignKey(x => x.CategoryGroupId)
                .OnDelete(DeleteBehavior.Restrict);
        }
    }
}