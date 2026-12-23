using System.Collections.Generic;
using System.Threading.Tasks;
using Application.Contracts.Repositories.Common;
using Domain.Entities.Catalogs;

namespace Application.Contracts.Repositories.Catalogs
{
    public interface ICategoryGroupRepository : IRepository<CategoryGroup>
    {
        Task<IReadOnlyList<CategoryGroup>> GetCuttableGroupsAsync();
    }
}