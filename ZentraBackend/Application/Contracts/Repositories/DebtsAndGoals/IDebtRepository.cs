using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using Application.Contracts.Repositories.Common;
using Domain.Entities.DebtsAndGoals;

namespace Application.Contracts.Repositories.DebtsAndGoals
{
    public interface IDebtRepository : IRepository<Debt>
    {
        Task<IReadOnlyList<Debt>> GetActiveByUserIdAsync(Guid userId);
        Task<IReadOnlyList<Debt>> GetAllByUserIdAsync(Guid userId);
    }
}