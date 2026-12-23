using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using Application.Contracts.Repositories.Common;
using Domain.Entities.Budgets;

namespace Application.Contracts.Repositories.Budgets
{
    public interface ICategoryRepository : IRepository<Category>
    {
        Task<IReadOnlyList<Category>> GetActiveByUserIdAsync(Guid userId);
        Task<bool> ExistsByNameAsync(Guid userId, string categoryName);
    }
}