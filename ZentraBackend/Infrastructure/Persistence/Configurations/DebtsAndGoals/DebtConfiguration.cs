using Domain.Entities.DebtsAndGoals;
using Domain.ValueObjects.DebtsAndGoals.Debt;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Infrastructure.Persistence.Configurations.DebtsAndGoals
{
    public class DebtConfiguration : IEntityTypeConfiguration<Debt>
    {
        public void Configure(EntityTypeBuilder<Debt> builder)
        {
            builder.ToTable("debts");

            builder.HasKey(x => x.Id);

            builder.Property(x => x.CreditorName)
                .HasConversion(v => v.Value, v => new CreditorName(v))
                .HasMaxLength(120)
                .IsRequired();

            builder.Property(x => x.PrincipalAmount)
                .HasConversion(v => v.Value, v => new PrincipalAmount(v))
                .HasPrecision(18, 2)
                .IsRequired();

            builder.Property(x => x.InterestRateMonthly)
                .HasConversion(v => v.Value, v => new InterestRateMonthly(v))
                .HasPrecision(5, 2)
                .IsRequired();

            builder.Property(x => x.IsSettled)
                .IsRequired();

            builder.Property(x => x.CreatedAt)
                .IsRequired();

            builder.HasOne(x => x.User)
                .WithMany()
                .HasForeignKey(x => x.UserId)
                .OnDelete(DeleteBehavior.Cascade);

            builder.HasOne(x => x.DebtType)
                .WithMany()
                .HasForeignKey(x => x.DebtTypeId)
                .OnDelete(DeleteBehavior.Restrict);
        }
    }
}