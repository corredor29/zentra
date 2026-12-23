using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Application.Contracts.Repositories.Productivity;
using Domain.Entities.Productivity;
using Microsoft.EntityFrameworkCore;

namespace Infrastructure.Persistence.Repositories.Productivity
{
    public class ActivityTagAssignmentRepository : IActivityTagAssignmentRepository
    {
        private readonly ZentraDbContext _context;

        public ActivityTagAssignmentRepository(ZentraDbContext context)
        {
            _context = context;
        }

        public async Task<IReadOnlyList<ActivityTagAssignment>> GetByActivityIdAsync(Guid activityId)
        {
            return await _context.ActivityTagAssignments
                .AsNoTracking()
                .Include(a => a.Tag)
                .Where(a => a.ActivityId == activityId)
                .ToListAsync();
        }

        public async Task AddRangeAsync(IEnumerable<ActivityTagAssignment> assignments)
        {
            await _context.ActivityTagAssignments.AddRangeAsync(assignments);
        }

        public async Task RemoveByActivityIdAsync(Guid activityId)
        {
            var existing = await _context.ActivityTagAssignments
                .Where(a => a.ActivityId == activityId)
                .ToListAsync();

            if (existing.Count > 0)
            {
                _context.ActivityTagAssignments.RemoveRange(existing);
            }
        }
    }
}