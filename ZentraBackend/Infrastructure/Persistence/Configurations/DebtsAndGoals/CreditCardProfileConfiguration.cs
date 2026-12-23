using Domain.Entities.DebtsAndGoals;
using Domain.ValueObjects.DebtsAndGoals.CreditCardProfile;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Infrastructure.Persistence.Configurations.DebtsAndGoals
{
    public class CreditCardProfileConfiguration : IEntityTypeConfiguration<CreditCardProfile>
    {
        public void Configure(EntityTypeBuilder<CreditCardProfile> builder)
        {
            builder.ToTable("credit_card_profiles");

            builder.HasKey(x => x.DebtId);

            builder.Property(x => x.CreditLimit)
                .HasConversion(v => v.Value, v => new CreditLimit(v))
                .HasPrecision(18, 2)
                .IsRequired();

            builder.Property(x => x.BillingCutoffDay)
                .HasConversion(v => v.Value, v => new BillingCutoffDay(v))
                .IsRequired();

            builder.Property(x => x.PaymentDueDay)
                .HasConversion(v => v.Value, v => new PaymentDueDay(v))
                .IsRequired();

            builder.HasOne(x => x.Debt)
                .WithOne()
                .HasForeignKey<CreditCardProfile>(x => x.DebtId)
                .OnDelete(DeleteBehavior.Cascade);

            builder.HasOne(x => x.FinancialAccount)
                .WithMany()
                .HasForeignKey(x => x.FinancialAccountId)
                .OnDelete(DeleteBehavior.Restrict);
        }
    }
}