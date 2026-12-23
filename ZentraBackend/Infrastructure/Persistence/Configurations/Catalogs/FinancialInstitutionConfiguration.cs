using Domain.Entities.Catalogs;
using Domain.ValueObjects.Catalogs.FinancialInstitution;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Infrastructure.Persistence.Configurations.Catalogs
{
    public class FinancialInstitutionConfiguration : IEntityTypeConfiguration<FinancialInstitution>
    {
        public void Configure(EntityTypeBuilder<FinancialInstitution> builder)
        {
            builder.ToTable("financial_institutions");

            builder.HasKey(x => x.Id);

            builder.Property(x => x.Name)
                .HasConversion(v => v.Value, v => new InstitutionName(v))
                .HasMaxLength(80)
                .IsRequired();

            builder.Property(x => x.AndroidPackageName)
                .HasConversion(
                    v => v == null ? null : v.Value,
                    v => v == null ? null : new AndroidPackageName(v))
                .HasMaxLength(120);
        }
    }
}