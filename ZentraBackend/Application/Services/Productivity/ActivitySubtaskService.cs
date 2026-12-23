using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Application.Contracts.Repositories.Common;
using Application.Contracts.Services.Productivity;
using Application.Contracts.Services.Realtime;
using Application.DTOs.Productivity.Responses;
using Domain.Entities.Productivity;
using Domain.ValueObjects.Productivity.ActivitySubtask;

namespace Application.Services.Productivity
{
    public class ActivitySubtaskService : IActivitySubtaskService
    {
        private readonly IUnitOfWork _unitOfWork;
        private readonly IRealtimeEventPublisher _realtimePublisher;

        public ActivitySubtaskService(IUnitOfWork unitOfWork, IRealtimeEventPublisher realtimePublisher)
        {
            _unitOfWork = unitOfWork;
            _realtimePublisher = realtimePublisher;
        }

        public async Task<IReadOnlyList<SubtaskResponse>> GetByActivityIdAsync(Guid userId, Guid activityId)
        {
            var activity = await _unitOfWork.Activities.GetByIdAsync(activityId);
            if (activity is null || activity.UserId != userId)
                return Array.Empty<SubtaskResponse>();

            var subtasks = await _unitOfWork.ActivitySubtasks.GetByActivityIdAsync(activityId);
            return subtasks.OrderBy(s => s.StepOrder.Value).Select(ToDto).ToList();
        }

        public async Task<SubtaskResponse> AddSubtaskAsync(
            Guid userId,
            Guid activityId,
            string description,
            int stepOrder)
        {
            var activity = await _unitOfWork.Activities.GetByIdAsync(activityId);
            if (activity is null || activity.UserId != userId)
                throw new InvalidOperationException("La actividad no existe o no pertenece al usuario.");

            var subtask = new ActivitySubtask(
                activity.Id,
                new StepOrder(stepOrder),
                new SubtaskDescription(description)
            );

            await _unitOfWork.ActivitySubtasks.AddAsync(subtask);
            await _unitOfWork.SaveChangesAsync();
            await _realtimePublisher.PublishWeeklyActivitySyncedAsync(userId, activity.Id);

            return ToDto(subtask);
        }

        public async Task<SubtaskResponse?> ToggleDoneAsync(Guid userId, Guid subtaskId)
        {
            var subtask = await _unitOfWork.ActivitySubtasks.GetByIdAsync(subtaskId);
            if (subtask is null) return null;

            var activity = await _unitOfWork.Activities.GetByIdAsync(subtask.ActivityId);
            if (activity is null || activity.UserId != userId)
                return null;

            subtask.ToggleDone();
            _unitOfWork.ActivitySubtasks.Update(subtask);
            await _unitOfWork.SaveChangesAsync();
            await _realtimePublisher.PublishWeeklyActivitySyncedAsync(userId, activity.Id);

            return ToDto(subtask);
        }

        private static SubtaskResponse ToDto(ActivitySubtask entity) => new(
            entity.Id,
            entity.StepOrder.Value,
            entity.Description.Value,
            entity.IsDone
        );
    }
}