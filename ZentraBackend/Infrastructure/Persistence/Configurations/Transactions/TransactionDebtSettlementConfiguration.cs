using Domain.Entities.Transactions;
using Domain.ValueObjects.Transactions.TransactionDebtSettlement;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Infrastructure.Persistence.Configurations.Transactions
{
    public class TransactionDebtSettlementConfiguration : IEntityTypeConfiguration<TransactionDebtSettlement>
    {
        public void Configure(EntityTypeBuilder<TransactionDebtSettlement> builder)
        {
            builder.ToTable("transaction_debt_settlements");

            builder.HasKey(x => new { x.TransactionId, x.DebtInstallmentId });

            builder.Property(x => x.AmountApplied)
                .HasConversion(v => v.Value, v => new AmountApplied(v))
                .HasPrecision(18, 2)
                .IsRequired();

            builder.HasOne(x => x.Transaction)
                .WithMany()
                .HasForeignKey(x => x.TransactionId)
                .OnDelete(DeleteBehavior.Cascade);

            builder.HasOne(x => x.DebtInstallment)
                .WithMany()
                .HasForeignKey(x => x.DebtInstallmentId)
                .OnDelete(DeleteBehavior.Cascade);
        }
    }
}