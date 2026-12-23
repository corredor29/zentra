using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using Domain.Entities.DebtsAndGoals;

namespace Application.Contracts.Services.DebtsAndGoals
{
    public interface IDebtTypeService
    {
        Task<IReadOnlyList<DebtType>> GetAllAsync();
        Task<DebtType?> GetByIdAsync(Guid id);
        Task<DebtType?> GetByCodeAsync(string code);
    }
}