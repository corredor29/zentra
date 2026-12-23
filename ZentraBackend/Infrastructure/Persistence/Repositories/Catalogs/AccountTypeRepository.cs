using System.Threading.Tasks;
using Application.Contracts.Repositories.Catalogs;
using Domain.Entities.Catalogs;
using Domain.ValueObjects.Catalogs.AccountType;
using Infrastructure.Persistence.Repositories.Common;
using Microsoft.EntityFrameworkCore;

namespace Infrastructure.Persistence.Repositories.Catalogs
{
    public class AccountTypeRepository : Repository<AccountType>, IAccountTypeRepository
    {
        public AccountTypeRepository(ZentraDbContext context) : base(context)
        {
        }

        public async Task<AccountType?> GetByCodeAsync(string code)
        {
            var codeVo = new AccountTypeCode(code);
            return await _dbSet.FirstOrDefaultAsync(a => a.Code == codeVo);
        }
    }
}