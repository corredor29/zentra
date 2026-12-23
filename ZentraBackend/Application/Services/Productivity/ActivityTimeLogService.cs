using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using Application.Contracts.Repositories.Common;
using Application.Contracts.Services.Productivity;
using Domain.Entities.Productivity;
using Domain.ValueObjects.Productivity.ActivityTimeLog;

namespace Application.Services.Productivity
{
    public class ActivityTimeLogService : IActivityTimeLogService
    {
        private readonly IUnitOfWork _unitOfWork;

        public ActivityTimeLogService(IUnitOfWork unitOfWork)
        {
            _unitOfWork = unitOfWork;
        }

        public async Task<IReadOnlyList<ActivityTimeLog>> GetByActivityIdAsync(Guid userId, Guid activityId)
        {
            var activity = await _unitOfWork.Activities.GetByIdAsync(activityId);
            if (activity is null || activity.UserId != userId)
                return Array.Empty<ActivityTimeLog>();

            return await _unitOfWork.ActivityTimeLogs.GetByActivityIdAsync(activityId);
        }

        public async Task<int> GetTotalLoggedMinutesAsync(Guid userId, Guid activityId)
        {
            var activity = await _unitOfWork.Activities.GetByIdAsync(activityId);
            if (activity is null || activity.UserId != userId)
                return 0;

            return await _unitOfWork.ActivityTimeLogs.GetTotalLoggedMinutesByActivityAsync(activityId);
        }

        public async Task<ActivityTimeLog> LogSessionAsync(
            Guid userId,
            Guid activityId,
            DateTimeOffset startedAt,
            DateTimeOffset endedAt)
        {
            var activity = await _unitOfWork.Activities.GetByIdAsync(activityId);
            if (activity is null || activity.UserId != userId)
                throw new InvalidOperationException("La actividad no existe o no pertenece al usuario.");

            var totalMinutes = Math.Max(1, (int)Math.Round((endedAt - startedAt).TotalMinutes));

            var log = new ActivityTimeLog(
                activity.Id,
                startedAt,
                endedAt,
                new ActualMinutes(totalMinutes)
            );

            await _unitOfWork.ActivityTimeLogs.AddAsync(log);
            await _unitOfWork.SaveChangesAsync();

            return log;
        }
    }
}