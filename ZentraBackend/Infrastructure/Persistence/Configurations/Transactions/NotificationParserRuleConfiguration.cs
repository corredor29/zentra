using Domain.Entities.Transactions;
using Domain.ValueObjects.Transactions.NotificationParserRule;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Infrastructure.Persistence.Configurations.Transactions
{
    public class NotificationParserRuleConfiguration : IEntityTypeConfiguration<NotificationParserRule>
    {
        public void Configure(EntityTypeBuilder<NotificationParserRule> builder)
        {
            builder.ToTable("notification_parser_rules");

            builder.HasKey(x => x.Id);

            builder.Property(x => x.RuleName)
                .HasConversion(v => v.Value, v => new RuleName(v))
                .HasMaxLength(80)
                .IsRequired();

            builder.Property(x => x.RegexAmountPattern)
                .HasConversion(v => v.Value, v => new RegexAmountPattern(v))
                .HasMaxLength(255)
                .IsRequired();

            builder.Property(x => x.RegexMerchantPattern)
                .HasConversion(v => v.Value, v => new RegexMerchantPattern(v))
                .HasMaxLength(255)
                .IsRequired();

            builder.Property(x => x.IsActive)
                .IsRequired();

            builder.HasOne(x => x.Institution)
                .WithMany()
                .HasForeignKey(x => x.InstitutionId)
                .OnDelete(DeleteBehavior.Cascade);
        }
    }
}