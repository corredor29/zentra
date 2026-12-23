using Domain.Entities.Productivity;
using Domain.ValueObjects.Productivity.ActivityFinancialCommitment;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Infrastructure.Persistence.Configurations.Productivity
{
    public class ActivityFinancialCommitmentConfiguration : IEntityTypeConfiguration<ActivityFinancialCommitment>
    {
        public void Configure(EntityTypeBuilder<ActivityFinancialCommitment> builder)
        {
            builder.ToTable("activity_financial_commitments");

            builder.HasKey(x => x.ActivityId);

            builder.Property(x => x.ReservedAmount)
                .HasConversion(v => v.Value, v => new ReservedAmount(v))
                .HasPrecision(18, 2)
                .IsRequired();

            builder.HasOne(x => x.Activity)
                .WithOne()
                .HasForeignKey<ActivityFinancialCommitment>(x => x.ActivityId)
                .OnDelete(DeleteBehavior.Cascade);

            builder.HasOne(x => x.BudgetCategory)
                .WithMany()
                .HasForeignKey(x => x.BudgetCategoryId)
                .OnDelete(DeleteBehavior.Restrict);

            builder.HasOne(x => x.LinkedDebtInstallment)
                .WithMany()
                .HasForeignKey(x => x.LinkedDebtInstallmentId)
                .OnDelete(DeleteBehavior.SetNull);

            builder.HasOne(x => x.ExecutedTransaction)
                .WithMany()
                .HasForeignKey(x => x.ExecutedTransactionId)
                .OnDelete(DeleteBehavior.SetNull);
        }
    }
}