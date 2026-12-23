using System.Threading.Tasks;
using Application.Contracts.Repositories.Common;
using Domain.Entities.Catalogs;

namespace Application.Contracts.Repositories.Catalogs
{
    public interface IFinancialInstitutionRepository : IRepository<FinancialInstitution>
    {
        Task<FinancialInstitution?> GetByAndroidPackageNameAsync(string packageName);
    }
}