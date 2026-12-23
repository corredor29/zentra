using System;
using System.Linq;
using System.Threading.Tasks;
using Application.Contracts.Repositories.Productivity;
using Domain.Entities.Productivity;
using Microsoft.EntityFrameworkCore;

namespace Infrastructure.Persistence.Repositories.Productivity
{
    public class ActivityFinancialCommitmentRepository : IActivityFinancialCommitmentRepository
    {
        private readonly ZentraDbContext _context;

        public ActivityFinancialCommitmentRepository(ZentraDbContext context)
        {
            _context = context;
        }

        public async Task<ActivityFinancialCommitment?> GetByActivityIdAsync(Guid activityId)
        {
            return await _context.ActivityFinancialCommitments
                .Include(c => c.BudgetCategory)
                .FirstOrDefaultAsync(c => c.ActivityId == activityId);
        }

        public async Task<decimal> GetTotalUnexecutedReservedByCategoryInWeekAsync(Guid userId, Guid categoryId, DateOnly weekMondayDate)
        {
            var scheduledIds = await _context.ActivitySchedules
                .AsNoTracking()
                .Where(s => s.WeekMondayDate == weekMondayDate)
                .Select(s => s.ActivityId)
                .ToListAsync();

            var commitments = await _context.ActivityFinancialCommitments
                .AsNoTracking()
                .Include(c => c.Activity)
                .Where(c => c.Activity.UserId == userId &&
                            c.BudgetCategoryId == categoryId &&
                            scheduledIds.Contains(c.ActivityId) &&
                            !c.Activity.IsCompleted &&
                            c.ExecutedTransactionId == null)
                .ToListAsync();

            return commitments.Sum(c => c.ReservedAmount.Value);
        }

        public async Task<decimal> GetTotalUnexecutedReservedInWeekAsync(Guid userId, DateOnly weekMondayDate)
        {
            var scheduledIds = await _context.ActivitySchedules
                .AsNoTracking()
                .Where(s => s.WeekMondayDate == weekMondayDate)
                .Select(s => s.ActivityId)
                .ToListAsync();

            var commitments = await _context.ActivityFinancialCommitments
                .AsNoTracking()
                .Include(c => c.Activity)
                .Where(c => c.Activity.UserId == userId &&
                            scheduledIds.Contains(c.ActivityId) &&
                            !c.Activity.IsCompleted &&
                            c.ExecutedTransactionId == null)
                .ToListAsync();

            return commitments.Sum(c => c.ReservedAmount.Value);
        }

        public async Task AddAsync(ActivityFinancialCommitment commitment)
        {
            await _context.ActivityFinancialCommitments.AddAsync(commitment);
        }

        public Task UpdateAsync(ActivityFinancialCommitment commitment)
        {
            _context.ActivityFinancialCommitments.Update(commitment);
            return Task.CompletedTask;
        }

        public Task RemoveAsync(ActivityFinancialCommitment commitment)
        {
            _context.ActivityFinancialCommitments.Remove(commitment);
            return Task.CompletedTask;
        }
    }
}