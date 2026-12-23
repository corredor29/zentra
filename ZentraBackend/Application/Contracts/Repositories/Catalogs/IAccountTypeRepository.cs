using System.Threading.Tasks;
using Application.Contracts.Repositories.Common;
using Domain.Entities.Catalogs;

namespace Application.Contracts.Repositories.Catalogs
{
    public interface IAccountTypeRepository : IRepository<AccountType>
    {
        Task<AccountType?> GetByCodeAsync(string code);
    }
}