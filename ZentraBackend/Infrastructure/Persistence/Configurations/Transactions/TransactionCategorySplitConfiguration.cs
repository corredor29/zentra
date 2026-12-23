using Domain.Entities.Transactions;
using Domain.ValueObjects.Transactions.TransactionCategorySplit;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Infrastructure.Persistence.Configurations.Transactions
{
    public class TransactionCategorySplitConfiguration : IEntityTypeConfiguration<TransactionCategorySplit>
    {
        public void Configure(EntityTypeBuilder<TransactionCategorySplit> builder)
        {
            builder.ToTable("transaction_category_splits");

            builder.HasKey(x => new { x.TransactionId, x.CategoryId });

            builder.Property(x => x.AllocatedAmount)
                .HasConversion(v => v.Value, v => new AllocatedAmount(v))
                .HasPrecision(18, 2)
                .IsRequired();

            builder.HasOne(x => x.Transaction)
                .WithMany()
                .HasForeignKey(x => x.TransactionId)
                .OnDelete(DeleteBehavior.Cascade);

            builder.HasOne(x => x.Category)
                .WithMany()
                .HasForeignKey(x => x.CategoryId)
                .OnDelete(DeleteBehavior.Restrict);
        }
    }
}