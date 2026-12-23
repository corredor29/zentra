using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using Domain.Entities.Identity;

namespace Application.Contracts.Repositories.Identity
{
    public interface ISignalrConnectionRepository
    {
        Task<IReadOnlyList<SignalrConnection>> GetByUserIdAsync(Guid userId);
        Task AddAsync(SignalrConnection connection);
        Task RemoveByConnectionIdAsync(string connectionId);
    }
}