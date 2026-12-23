using Domain.Entities.Transactions;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Infrastructure.Persistence.Configurations.Transactions
{
    public class TransactionGoalDepositConfiguration : IEntityTypeConfiguration<TransactionGoalDeposit>
    {
        public void Configure(EntityTypeBuilder<TransactionGoalDeposit> builder)
        {
            builder.ToTable("transaction_goal_deposits");

            builder.HasKey(x => x.TransactionId);

            builder.HasOne(x => x.Transaction)
                .WithOne()
                .HasForeignKey<TransactionGoalDeposit>(x => x.TransactionId)
                .OnDelete(DeleteBehavior.Cascade);

            builder.HasOne(x => x.SavingsGoal)
                .WithMany()
                .HasForeignKey(x => x.SavingsGoalId)
                .OnDelete(DeleteBehavior.Cascade);
        }
    }
}