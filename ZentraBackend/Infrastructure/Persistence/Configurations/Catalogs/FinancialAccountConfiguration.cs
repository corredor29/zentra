using Domain.Entities.Catalogs;
using Domain.ValueObjects.Catalogs.FinancialAccount;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Infrastructure.Persistence.Configurations.Catalogs
{
    public class FinancialAccountConfiguration : IEntityTypeConfiguration<FinancialAccount>
    {
        public void Configure(EntityTypeBuilder<FinancialAccount> builder)
        {
            builder.ToTable("financial_accounts");

            builder.HasKey(x => x.Id);

            builder.Property(x => x.Name)
                .HasConversion(v => v.Value, v => new AccountName(v))
                .HasMaxLength(80)
                .IsRequired();

            builder.HasIndex(x => new { x.UserId, x.Name })
                .IsUnique();

            builder.Property(x => x.InitialBalance)
                .HasConversion(v => v.Value, v => new InitialBalance(v))
                .HasPrecision(18, 2)
                .IsRequired();

            builder.Property(x => x.IsActive)
                .IsRequired();

            builder.Property(x => x.CreatedAt)
                .IsRequired();

            builder.HasOne(x => x.User)
                .WithMany()
                .HasForeignKey(x => x.UserId)
                .OnDelete(DeleteBehavior.Cascade);

            builder.HasOne(x => x.AccountType)
                .WithMany()
                .HasForeignKey(x => x.AccountTypeId)
                .OnDelete(DeleteBehavior.Restrict);

            builder.HasOne(x => x.Institution)
                .WithMany()
                .HasForeignKey(x => x.InstitutionId)
                .OnDelete(DeleteBehavior.Restrict);
        }
    }
}