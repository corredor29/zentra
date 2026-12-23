using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Application.Contracts.Repositories.Common;
using Application.Contracts.Services.Identity;
using Application.Contracts.Services.Productivity;
using Application.Contracts.Services.Realtime;
using Application.Contracts.Services.Transactions;
using Application.DTOs.Productivity.Requests;
using Application.DTOs.Productivity.Responses;
using Application.DTOs.Transactions.Requests;
using Domain.Entities.Productivity;
using Domain.ValueObjects.Productivity.Activity;
using Domain.ValueObjects.Productivity.ActivitySchedule;
using Domain.ValueObjects.Productivity.ActivitySubtask;

namespace Application.Services.Productivity
{
    public class ActivityService : IActivityService
    {
        private readonly IUnitOfWork _unitOfWork;
        private readonly IActivityFinancialCommitmentService _financialCommitmentService;
        private readonly IActivityTagAssignmentService _tagAssignmentService;
        private readonly ITransactionService _transactionService;
        private readonly IRealtimeEventPublisher _realtimePublisher;
        private readonly IUserClock _userClock;

        public ActivityService(
            IUnitOfWork unitOfWork,
            IActivityFinancialCommitmentService financialCommitmentService,
            IActivityTagAssignmentService tagAssignmentService,
            ITransactionService transactionService,
            IRealtimeEventPublisher realtimePublisher,
            IUserClock userClock)
        {
            _unitOfWork = unitOfWork;
            _financialCommitmentService = financialCommitmentService;
            _tagAssignmentService = tagAssignmentService;
            _transactionService = transactionService;
            _realtimePublisher = realtimePublisher;
            _userClock = userClock;
        }

        public async Task<ActivityItemResponse?> GetByIdAsync(Guid userId, Guid activityId)
        {
            var activity = await _unitOfWork.Activities.GetByIdAsync(activityId);
            if (activity is null || activity.UserId != userId)
                return null;

            return await BuildActivityDtoAsync(userId, activity);
        }

        public async Task<IReadOnlyList<ActivityItemResponse>> GetBacklogByUserIdAsync(Guid userId)
        {
            var activities = await _unitOfWork.Activities.GetBacklogByUserIdAsync(userId);
            var results = new List<ActivityItemResponse>(activities.Count);

            foreach (var activity in activities.OrderByDescending(a => a.CreatedAt))
            {
                results.Add(await BuildActivityDtoAsync(userId, activity));
            }

            return results;
        }

        public Task<ActivityItemResponse> CreateAsync(Guid userId, CreateActivityRequest request)
            => _unitOfWork.ExecuteInTransactionAsync(() => CreateCoreAsync(userId, request));

        private async Task<ActivityItemResponse> CreateCoreAsync(Guid userId, CreateActivityRequest request)
        {
            var activity = new Activity(
                userId,
                new ActivityTitle(request.Title),
                new DetailedNotes(request.DetailedNotes),
                new EstimatedDurationMinutes(request.EstimatedDurationMinutes),
                new CognitiveLoadLevel(request.CognitiveLoadLevel)
            );

            await _unitOfWork.Activities.AddAsync(activity);
            await _unitOfWork.SaveChangesAsync();

            if (request.Subtasks is not null && request.Subtasks.Count > 0)
            {
                var subtasks = request.Subtasks
                    .Select((desc, idx) => new ActivitySubtask(
                        activity.Id,
                        new StepOrder(idx + 1),
                        new SubtaskDescription(desc)))
                    .ToList();

                await _unitOfWork.ActivitySubtasks.AddRangeAsync(subtasks);
                await _unitOfWork.SaveChangesAsync();
            }

            if (request.TagIds is not null && request.TagIds.Count > 0)
            {
                await _tagAssignmentService.AssignTagsToActivityAsync(userId, activity.Id, request.TagIds);
            }

            if (request.WeekMondayDate.HasValue && request.DayOfWeek.HasValue)
            {
                var schedule = new ActivitySchedule(
                    activity.Id,
                    request.WeekMondayDate.Value,
                    new ScheduledDayOfWeek(request.DayOfWeek.Value),
                    new ListSortOrder(1),
                    request.SpecificStartTime
                );

                await _unitOfWork.ActivitySchedules.AddAsync(schedule);
                await _unitOfWork.SaveChangesAsync();
            }

            if (request.ReservedAmount.HasValue && request.ReservedAmount.Value > 0 && request.BudgetCategoryId.HasValue)
            {
                await _financialCommitmentService.AssignCommitmentAsync(
                    userId,
                    activity.Id,
                    request.BudgetCategoryId.Value,
                    request.ReservedAmount.Value,
                    request.LinkedDebtInstallmentId
                );
            }

            await _realtimePublisher.PublishWeeklyActivitySyncedAsync(userId, activity.Id);

            return await BuildActivityDtoAsync(userId, activity);
        }

        public Task<ActivityItemResponse> CompleteAsync(Guid userId, CompleteActivityRequest request)
            => _unitOfWork.ExecuteInTransactionAsync(() => CompleteCoreAsync(userId, request));

        private async Task<ActivityItemResponse> CompleteCoreAsync(Guid userId, CompleteActivityRequest request)
        {
            var activity = await _unitOfWork.Activities.GetByIdAsync(request.ActivityId)
                ?? throw new InvalidOperationException("La actividad no existe.");

            if (activity.UserId != userId)
                throw new InvalidOperationException("No tienes permiso sobre esta actividad.");

            activity.Complete();
            _unitOfWork.Activities.Update(activity);

            var commitment = await _unitOfWork.ActivityFinancialCommitments.GetByActivityIdAsync(activity.Id);
            if (commitment is not null && !commitment.ExecutedTransactionId.HasValue && request.FinancialAccountIdForPayment.HasValue)
            {
                var today = (await _userClock.GetCalendarAsync(userId)).Today;
                var period = await _unitOfWork.MonthlyPeriods.GetByYearAndMonthAsync(userId, today.Year, today.Month)
                    ?? throw new InvalidOperationException("Debes tener un periodo mensual abierto para ejecutar el gasto de esta actividad.");

                var finalAmount = request.ActualPaidAmount ?? commitment.ReservedAmount.Value;

                var tx = await _transactionService.RegisterAsync(
                    userId,
                    new RegisterTransactionRequest(
                        period.Id,
                        request.FinancialAccountIdForPayment.Value,
                        $"Actividad completada: {activity.Title.Value}",
                        finalAmount,
                        false,
                        null,
                        new List<CategorySplitItemRequest>
                        {
                            new(commitment.BudgetCategoryId, finalAmount)
                        },
                        commitment.LinkedDebtInstallmentId
                    ));

                commitment.MarkAsExecuted(tx.Id);
                await _unitOfWork.ActivityFinancialCommitments.UpdateAsync(commitment);
            }

            await _unitOfWork.SaveChangesAsync();

            // Sin cuenta de pago no se registra transacción, pero completar la actividad libera su reserva
            if (commitment is not null && !request.FinancialAccountIdForPayment.HasValue)
                await _realtimePublisher.PublishCurrentDailyLimitUpdatedAsync(userId);

            await _realtimePublisher.PublishWeeklyActivitySyncedAsync(userId, activity.Id);

            return await BuildActivityDtoAsync(userId, activity);
        }

        public async Task DeleteAsync(Guid userId, Guid activityId)
        {
            var activity = await _unitOfWork.Activities.GetByIdAsync(activityId);
            if (activity is null || activity.UserId != userId)
                return;

            var previousWeek = (await _unitOfWork.ActivitySchedules.GetByActivityIdAsync(activityId))?.WeekMondayDate;
            var hadCommitment = await _unitOfWork.ActivityFinancialCommitments.GetByActivityIdAsync(activityId) is not null;

            _unitOfWork.Activities.Delete(activity);
            await _unitOfWork.SaveChangesAsync();

            if (hadCommitment)
                await _realtimePublisher.PublishCurrentDailyLimitUpdatedAsync(userId);

            await _realtimePublisher.PublishWeeklyActivitySyncedAsync(userId, activityId, previousWeek);
        }

        private async Task<ActivityItemResponse> BuildActivityDtoAsync(Guid userId, Activity activity)
        {
            var schedule = await _unitOfWork.ActivitySchedules.GetByActivityIdAsync(activity.Id);
            var commitment = await _unitOfWork.ActivityFinancialCommitments.GetByActivityIdAsync(activity.Id);
            var subtasks = await _unitOfWork.ActivitySubtasks.GetByActivityIdAsync(activity.Id);
            var tags = await _tagAssignmentService.GetTagsByActivityIdAsync(userId, activity.Id);

            string? categoryName = null;
            if (commitment is not null)
            {
                var category = await _unitOfWork.Categories.GetByIdAsync(commitment.BudgetCategoryId);
                categoryName = category?.Name.Value;
            }

            var subtaskDtos = subtasks
                .OrderBy(s => s.StepOrder.Value)
                .Select(s => new SubtaskResponse(
                    s.Id,
                    s.StepOrder.Value,
                    s.Description.Value,
                    s.IsDone))
                .ToList();

            return new ActivityItemResponse(
                activity.Id,
                activity.Title.Value,
                activity.DetailedNotes.Value,
                activity.EstimatedDurationMinutes.Value,
                activity.CognitiveLoadLevel.Value,
                activity.IsCompleted,
                schedule?.WeekMondayDate,
                schedule?.DayOfWeek.Value,
                schedule?.ListSortOrder.Value,
                schedule?.SpecificStartTime,
                commitment?.ReservedAmount.Value,
                commitment?.BudgetCategoryId,
                categoryName,
                commitment?.LinkedDebtInstallmentId,
                commitment?.ExecutedTransactionId.HasValue ?? false,
                subtaskDtos,
                tags
            );
        }
    }
}