using System.Threading.Tasks;
using Application.Contracts.Repositories.DebtsAndGoals;
using Domain.Entities.DebtsAndGoals;
using Domain.ValueObjects.DebtsAndGoals.DebtType;
using Infrastructure.Persistence.Repositories.Common;
using Microsoft.EntityFrameworkCore;

namespace Infrastructure.Persistence.Repositories.DebtsAndGoals
{
    public class DebtTypeRepository : Repository<DebtType>, IDebtTypeRepository
    {
        public DebtTypeRepository(ZentraDbContext context) : base(context)
        {
        }

        public async Task<DebtType?> GetByCodeAsync(string code)
        {
            var codeVo = new DebtTypeCode(code);
            return await _dbSet.FirstOrDefaultAsync(d => d.Code == codeVo);
        }
    }
}