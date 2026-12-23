using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using Application.Contracts.Repositories.Common;
using Domain.Entities.Identity;

namespace Application.Contracts.Repositories.Identity
{
    public interface IUserDeviceRepository : IRepository<UserDevice>
    {
        Task<UserDevice?> GetByIdentifierAsync(Guid userId, string deviceIdentifier);
        Task<IReadOnlyList<UserDevice>> GetAuthorizedByDeviceIdentifierAsync(string deviceIdentifier);
        Task<IReadOnlyList<UserDevice>> GetByUserIdAsync(Guid userId);
    }
}