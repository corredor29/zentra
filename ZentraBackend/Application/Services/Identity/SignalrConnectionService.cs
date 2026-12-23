using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Application.Contracts.Repositories.Common;
using Application.Contracts.Services.Identity;
using Domain.Entities.Identity;
using Domain.ValueObjects.Identity.SignalrConnection;

namespace Application.Services.Identity
{
    public class SignalrConnectionService : ISignalrConnectionService
    {
        private readonly IUnitOfWork _unitOfWork;

        public SignalrConnectionService(IUnitOfWork unitOfWork)
        {
            _unitOfWork = unitOfWork;
        }

        public async Task RegisterConnectionAsync(string connectionId, Guid userId, Guid? userDeviceId = null)
        {
            var connection = new SignalrConnection(
                new ConnectionId(connectionId),
                userId,
                userDeviceId
            );

            await _unitOfWork.SignalrConnections.AddAsync(connection);
            await _unitOfWork.SaveChangesAsync();
        }

        public async Task RemoveConnectionAsync(string connectionId)
        {
            await _unitOfWork.SignalrConnections.RemoveByConnectionIdAsync(connectionId);
            await _unitOfWork.SaveChangesAsync();
        }

        public async Task<IReadOnlyList<string>> GetActiveConnectionIdsByUserAsync(Guid userId)
        {
            var connections = await _unitOfWork.SignalrConnections.GetByUserIdAsync(userId);
            return connections.Select(c => c.ConnectionId.Value).ToList();
        }
    }
}