using Domain.Entities.Transactions;
using Domain.ValueObjects.Transactions.Transaction;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Infrastructure.Persistence.Configurations.Transactions
{
    public class TransactionConfiguration : IEntityTypeConfiguration<Transaction>
    {
        public void Configure(EntityTypeBuilder<Transaction> builder)
        {
            builder.ToTable("transactions");

            builder.HasKey(x => x.Id);

            builder.Property(x => x.Description)
                .HasConversion(v => v.Value, v => new TransactionDescription(v))
                .HasMaxLength(200)
                .IsRequired();

            builder.Property(x => x.TotalAmount)
                .HasConversion(v => v.Value, v => new TransactionTotalAmount(v))
                .HasPrecision(18, 2)
                .IsRequired();

            builder.Property(x => x.IsInflow)
                .IsRequired();

            builder.Property(x => x.OccurredAt)
                .IsRequired();

            builder.HasOne(x => x.MonthlyPeriod)
                .WithMany()
                .HasForeignKey(x => x.MonthlyPeriodId)
                .OnDelete(DeleteBehavior.Cascade);

            builder.HasOne(x => x.FinancialAccount)
                .WithMany()
                .HasForeignKey(x => x.FinancialAccountId)
                .OnDelete(DeleteBehavior.Restrict);

            builder.HasOne(x => x.Merchant)
                .WithMany()
                .HasForeignKey(x => x.MerchantId)
                .OnDelete(DeleteBehavior.SetNull);
        }
    }
}