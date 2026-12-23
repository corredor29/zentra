using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using Application.Contracts.Repositories.Common;
using Domain.Entities.Catalogs;

namespace Application.Contracts.Repositories.Catalogs
{
    public interface IFinancialAccountRepository : IRepository<FinancialAccount>
    {
        Task<IReadOnlyList<FinancialAccount>> GetActiveByUserIdAsync(Guid userId);
        Task<bool> ExistsByNameAsync(Guid userId, string accountName);
    }
}