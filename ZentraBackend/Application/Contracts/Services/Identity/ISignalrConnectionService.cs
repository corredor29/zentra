using System;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace Application.Contracts.Services.Identity
{
    public interface ISignalrConnectionService
    {
        Task RegisterConnectionAsync(string connectionId, Guid userId, Guid? userDeviceId = null);
        Task RemoveConnectionAsync(string connectionId);
        Task<IReadOnlyList<string>> GetActiveConnectionIdsByUserAsync(Guid userId);
    }
}