using Domain.Entities.DebtsAndGoals;
using Domain.ValueObjects.DebtsAndGoals.DebtInstallment;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Infrastructure.Persistence.Configurations.DebtsAndGoals
{
    public class DebtInstallmentConfiguration : IEntityTypeConfiguration<DebtInstallment>
    {
        public void Configure(EntityTypeBuilder<DebtInstallment> builder)
        {
            builder.ToTable("debt_installments");

            builder.HasKey(x => x.Id);

            builder.Property(x => x.InstallmentNumber)
                .HasConversion(v => v.Value, v => new InstallmentNumber(v))
                .IsRequired();

            builder.HasIndex(x => new { x.DebtId, x.InstallmentNumber })
                .IsUnique();

            builder.Property(x => x.DueDate)
                .IsRequired();

            builder.Property(x => x.PrincipalPortion)
                .HasConversion(v => v.Value, v => new PrincipalPortion(v))
                .HasPrecision(18, 2)
                .IsRequired();

            builder.Property(x => x.InterestPortion)
                .HasConversion(v => v.Value, v => new InterestPortion(v))
                .HasPrecision(18, 2)
                .IsRequired();

            builder.Property(x => x.IsPaid)
                .IsRequired();

            builder.Ignore(x => x.TotalInstallmentAmount);

            builder.HasOne(x => x.Debt)
                .WithMany()
                .HasForeignKey(x => x.DebtId)
                .OnDelete(DeleteBehavior.Cascade);
        }
    }
}