using System;
using Domain.Common;
using Domain.ValueObjects.Catalogs.AccountType;

namespace Domain.Entities.Catalogs
{
    public class AccountType : BaseEntity
    {
        public AccountTypeCode Code { get; private set; } = null!;
        public AccountTypeName Name { get; private set; } = null!;
        public bool AllowsNegativeBalance { get; private set; }

        private AccountType() { }

        public AccountType(AccountTypeCode code, AccountTypeName name, bool allowsNegativeBalance = false)
        {
            Code = code ?? throw new ArgumentNullException(nameof(code));
            Name = name ?? throw new ArgumentNullException(nameof(name));
            AllowsNegativeBalance = allowsNegativeBalance;
        }
    }
}