using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Application.Contracts.Repositories.Identity;
using Domain.Entities.Identity;
using Domain.ValueObjects.Identity.SignalrConnection;
using Microsoft.EntityFrameworkCore;

namespace Infrastructure.Persistence.Repositories.Identity
{
    public class SignalrConnectionRepository : ISignalrConnectionRepository
    {
        private readonly ZentraDbContext _context;

        public SignalrConnectionRepository(ZentraDbContext context)
        {
            _context = context;
        }

        public async Task<IReadOnlyList<SignalrConnection>> GetByUserIdAsync(Guid userId)
        {
            return await _context.SignalrConnections
                .AsNoTracking()
                .Where(c => c.UserId == userId)
                .ToListAsync();
        }

        public async Task AddAsync(SignalrConnection connection)
        {
            await _context.SignalrConnections.AddAsync(connection);
        }

        public async Task RemoveByConnectionIdAsync(string connectionId)
        {
            var idVo = new ConnectionId(connectionId);
            var existing = await _context.SignalrConnections
                .FirstOrDefaultAsync(c => c.ConnectionId == idVo);

            if (existing is not null)
            {
                _context.SignalrConnections.Remove(existing);
            }
        }
    }
}