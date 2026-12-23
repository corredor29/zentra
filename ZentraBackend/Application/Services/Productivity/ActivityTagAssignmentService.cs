using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Application.Contracts.Repositories.Common;
using Application.Contracts.Services.Productivity;
using Application.Contracts.Services.Realtime;
using Application.DTOs.Productivity.Responses;
using Domain.Entities.Productivity;

namespace Application.Services.Productivity
{
    public class ActivityTagAssignmentService : IActivityTagAssignmentService
    {
        private readonly IUnitOfWork _unitOfWork;
        private readonly IRealtimeEventPublisher _realtimePublisher;

        public ActivityTagAssignmentService(IUnitOfWork unitOfWork, IRealtimeEventPublisher realtimePublisher)
        {
            _unitOfWork = unitOfWork;
            _realtimePublisher = realtimePublisher;
        }

        public async Task<IReadOnlyList<ActivityTagResponse>> GetTagsByActivityIdAsync(Guid userId, Guid activityId)
        {
            var activity = await _unitOfWork.Activities.GetByIdAsync(activityId);
            if (activity is null || activity.UserId != userId)
                return Array.Empty<ActivityTagResponse>();

            var assignments = await _unitOfWork.ActivityTagAssignments.GetByActivityIdAsync(activityId);
            var results = new List<ActivityTagResponse>(assignments.Count);

            foreach (var assignment in assignments)
            {
                var tag = assignment.Tag ?? await _unitOfWork.ActivityTags.GetByIdAsync(assignment.TagId);
                if (tag is not null && tag.UserId == userId)
                {
                    results.Add(new ActivityTagResponse(
                        tag.Id,
                        tag.Name.Value,
                        tag.ColorHex.Value
                    ));
                }
            }

            return results;
        }

        public async Task AssignTagsToActivityAsync(
            Guid userId,
            Guid activityId,
            IReadOnlyList<Guid> tagIds)
        {
            var activity = await _unitOfWork.Activities.GetByIdAsync(activityId);
            if (activity is null || activity.UserId != userId)
                throw new InvalidOperationException("La actividad no existe o no pertenece al usuario.");

            var distinctIds = (tagIds ?? Array.Empty<Guid>()).Distinct().ToList();
            var userTags = await _unitOfWork.ActivityTags.GetByUserIdAsync(userId);
            if (distinctIds.Except(userTags.Select(t => t.Id)).Any())
                throw new InvalidOperationException("Una o más etiquetas no existen o no pertenecen al usuario.");

            await _unitOfWork.ActivityTagAssignments.RemoveByActivityIdAsync(activityId);

            if (distinctIds.Count > 0)
            {
                var entities = distinctIds
                    .Select(tagId => new ActivityTagAssignment(activityId, tagId))
                    .ToList();

                await _unitOfWork.ActivityTagAssignments.AddRangeAsync(entities);
            }

            await _unitOfWork.SaveChangesAsync();
            await _realtimePublisher.PublishWeeklyActivitySyncedAsync(userId, activityId);
        }
    }
}