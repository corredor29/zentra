using Domain.Entities.Catalogs;
using Domain.ValueObjects.Catalogs.CategoryGroup;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Infrastructure.Persistence.Configurations.Catalogs
{
    public class CategoryGroupConfiguration : IEntityTypeConfiguration<CategoryGroup>
    {
        public void Configure(EntityTypeBuilder<CategoryGroup> builder)
        {
            builder.ToTable("category_groups");

            builder.HasKey(x => x.Id);

            builder.Property(x => x.Name)
                .HasConversion(v => v.Value, v => new CategoryGroupName(v))
                .HasMaxLength(60)
                .IsRequired();

            builder.Property(x => x.SuggestedIncomePercentage)
                .HasConversion(v => v.Value, v => new SuggestedIncomePercentage(v))
                .HasPrecision(5, 2)
                .IsRequired();

            builder.Property(x => x.IsCuttableInSimulator)
                .IsRequired();
        }
    }
}