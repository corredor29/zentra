using Domain.Entities.Catalogs;
using Domain.ValueObjects.Catalogs.AccountType;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Infrastructure.Persistence.Configurations.Catalogs
{
    public class AccountTypeConfiguration : IEntityTypeConfiguration<AccountType>
    {
        public void Configure(EntityTypeBuilder<AccountType> builder)
        {
            builder.ToTable("account_types");

            builder.HasKey(x => x.Id);

            builder.Property(x => x.Code)
                .HasConversion(v => v.Value, v => new AccountTypeCode(v))
                .HasMaxLength(30)
                .IsRequired();

            builder.HasIndex(x => x.Code)
                .IsUnique();

            builder.Property(x => x.Name)
                .HasConversion(v => v.Value, v => new AccountTypeName(v))
                .HasMaxLength(60)
                .IsRequired();

            builder.Property(x => x.AllowsNegativeBalance)
                .IsRequired();
        }
    }
}