using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using Application.Contracts.Repositories.Common;
using Domain.Entities.Catalogs;

namespace Application.Contracts.Repositories.Catalogs
{
    public interface IMerchantRepository : IRepository<Merchant>
    {
        Task<IReadOnlyList<Merchant>> GetByUserIdAsync(Guid userId);
        Task<Merchant?> GetByNameAsync(Guid userId, string merchantName);
    }
}