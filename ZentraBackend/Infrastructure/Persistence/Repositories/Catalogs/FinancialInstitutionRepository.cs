using System.Threading.Tasks;
using Application.Contracts.Repositories.Catalogs;
using Domain.Entities.Catalogs;
using Domain.ValueObjects.Catalogs.FinancialInstitution;
using Infrastructure.Persistence.Repositories.Common;
using Microsoft.EntityFrameworkCore;

namespace Infrastructure.Persistence.Repositories.Catalogs
{
    public class FinancialInstitutionRepository : Repository<FinancialInstitution>, IFinancialInstitutionRepository
    {
        public FinancialInstitutionRepository(ZentraDbContext context) : base(context)
        {
        }

        public async Task<FinancialInstitution?> GetByAndroidPackageNameAsync(string packageName)
        {
            var packageVo = new AndroidPackageName(packageName);
            return await _dbSet.FirstOrDefaultAsync(i => i.AndroidPackageName == packageVo);
        }
    }
}