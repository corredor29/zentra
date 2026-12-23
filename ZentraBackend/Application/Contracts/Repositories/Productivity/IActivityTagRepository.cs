using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using Application.Contracts.Repositories.Common;
using Domain.Entities.Productivity;

namespace Application.Contracts.Repositories.Productivity
{
    public interface IActivityTagRepository : IRepository<ActivityTag>
    {
        Task<IReadOnlyList<ActivityTag>> GetByUserIdAsync(Guid userId);
        Task<bool> ExistsByNameAsync(Guid userId, string tagName);
    }
}