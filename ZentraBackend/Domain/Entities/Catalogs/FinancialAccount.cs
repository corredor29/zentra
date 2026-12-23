using System;
using Domain.Common;
using Domain.Entities.Identity;
using Domain.ValueObjects.Catalogs.FinancialAccount;

namespace Domain.Entities.Catalogs
{
    public class FinancialAccount : BaseEntity
    {
        public Guid UserId { get; private set; }
        public Guid AccountTypeId { get; private set; }
        public Guid InstitutionId { get; private set; }
        public AccountName Name { get; private set; } = null!;
        public InitialBalance InitialBalance { get; private set; } = null!;
        public bool IsActive { get; private set; }
        public DateTimeOffset CreatedAt { get; private set; }

        public User User { get; private set; } = null!;
        public AccountType AccountType { get; private set; } = null!;
        public FinancialInstitution Institution { get; private set; } = null!;

        private FinancialAccount() { }

        public FinancialAccount(
            Guid userId,
            Guid accountTypeId,
            Guid institutionId,
            AccountName name,
            InitialBalance initialBalance)
        {
            if (userId == Guid.Empty)
                throw new ArgumentException("UserId cannot be empty.", nameof(userId));
            if (accountTypeId == Guid.Empty)
                throw new ArgumentException("AccountTypeId cannot be empty.", nameof(accountTypeId));
            if (institutionId == Guid.Empty)
                throw new ArgumentException("InstitutionId cannot be empty.", nameof(institutionId));

            UserId = userId;
            AccountTypeId = accountTypeId;
            InstitutionId = institutionId;
            Name = name ?? throw new ArgumentNullException(nameof(name));
            InitialBalance = initialBalance ?? throw new ArgumentNullException(nameof(initialBalance));
            IsActive = true;
            CreatedAt = DateTimeOffset.UtcNow;
        }

        public void Rename(AccountName newName)
        {
            Name = newName ?? throw new ArgumentNullException(nameof(newName));
        }

        public void Deactivate() => IsActive = false;
        public void Activate() => IsActive = true;
    }
}