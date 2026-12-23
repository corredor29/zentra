using System.Threading.Tasks;
using Application.Contracts.Repositories.Common;
using Domain.Entities.DebtsAndGoals;

namespace Application.Contracts.Repositories.DebtsAndGoals
{
    public interface IDebtTypeRepository : IRepository<DebtType>
    {
        Task<DebtType?> GetByCodeAsync(string code);
    }
}