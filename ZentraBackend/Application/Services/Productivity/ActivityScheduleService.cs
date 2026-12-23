using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Application.Contracts.Repositories.Common;
using Application.Contracts.Services.Productivity;
using Application.Contracts.Services.Realtime;
using Application.DTOs.Productivity.Requests;
using Application.DTOs.Productivity.Responses;
using Domain.Entities.Productivity;
using Domain.ValueObjects.Productivity.ActivitySchedule;

namespace Application.Services.Productivity
{
    public class ActivityScheduleService : IActivityScheduleService
    {
        private static readonly string[] SpanishDayNames =
        {
            "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"
        };

        private readonly IUnitOfWork _unitOfWork;
        private readonly IActivityService _activityService;
        private readonly IRealtimeEventPublisher _realtimePublisher;

        public ActivityScheduleService(
            IUnitOfWork unitOfWork,
            IActivityService activityService,
            IRealtimeEventPublisher realtimePublisher)
        {
            _unitOfWork = unitOfWork;
            _activityService = activityService;
            _realtimePublisher = realtimePublisher;
        }

        public async Task<WeeklyPlannerBoardResponse> GetWeeklyBoardAsync(Guid userId, DateOnly weekMondayDate)
        {
            var period = await _unitOfWork.MonthlyPeriods
                .GetByYearAndMonthAsync(userId, weekMondayDate.Year, weekMondayDate.Month);

            int maxDailyMinutes = period?.DailyMaxWorkMinutes.Value ?? 480;

            var scheduledActivities = await _unitOfWork.Activities.GetScheduledForWeekAsync(userId, weekMondayDate);
            var scheduledDtos = new List<ActivityItemResponse>(scheduledActivities.Count);

            foreach (var activity in scheduledActivities)
            {
                var dto = await _activityService.GetByIdAsync(userId, activity.Id);
                if (dto is not null)
                    scheduledDtos.Add(dto);
            }

            var days = new List<DayColumnPlannerResponse>(7);
            decimal totalMoneyCommittedInWeek = 0m;

            for (int dayIndex = 1; dayIndex <= 7; dayIndex++)
            {
                var dayDate = weekMondayDate.AddDays(dayIndex - 1);
                var dayActivities = scheduledDtos
                    .Where(a => a.DayOfWeek == dayIndex)
                    .OrderBy(a => a.ListSortOrder ?? 1)
                    .ThenBy(a => a.SpecificStartTime)
                    .ToList();

                int totalMinutes = dayActivities.Sum(a => a.EstimatedDurationMinutes);
                decimal committedMoney = dayActivities
                    .Where(a => !a.IsFinanciallyExecuted && a.ReservedAmount.HasValue)
                    .Sum(a => a.ReservedAmount!.Value);

                totalMoneyCommittedInWeek += committedMoney;

                days.Add(new DayColumnPlannerResponse(
                    dayIndex,
                    SpanishDayNames[dayIndex - 1],
                    dayDate,
                    totalMinutes,
                    maxDailyMinutes,
                    totalMinutes > maxDailyMinutes,
                    committedMoney,
                    dayActivities
                ));
            }

            var backlog = await _activityService.GetBacklogByUserIdAsync(userId);

            return new WeeklyPlannerBoardResponse(
                weekMondayDate,
                totalMoneyCommittedInWeek,
                days,
                backlog
            );
        }

        public async Task<ActivityItemResponse> ScheduleOrRescheduleAsync(
            Guid userId,
            ScheduleActivityInWeekRequest request)
        {
            var activity = await _unitOfWork.Activities.GetByIdAsync(request.ActivityId);
            if (activity is null || activity.UserId != userId)
                throw new InvalidOperationException("La actividad no existe o no pertenece al usuario.");

            var existingSchedule = await _unitOfWork.ActivitySchedules.GetByActivityIdAsync(activity.Id);
            var previousWeek = existingSchedule?.WeekMondayDate;
            var budgetLevelsBefore = await CaptureCommitmentBudgetLevelsAsync(userId, activity.Id);
            var dayVo = new ScheduledDayOfWeek(request.DayOfWeek);
            var orderVo = new ListSortOrder(request.ListSortOrder);

            if (existingSchedule is not null)
            {
                existingSchedule.Reschedule(
                    request.WeekMondayDate,
                    dayVo,
                    orderVo,
                    request.SpecificStartTime);

                await _unitOfWork.ActivitySchedules.UpdateAsync(existingSchedule);
            }
            else
            {
                var newSchedule = new ActivitySchedule(
                    activity.Id,
                    request.WeekMondayDate,
                    dayVo,
                    orderVo,
                    request.SpecificStartTime);

                await _unitOfWork.ActivitySchedules.AddAsync(newSchedule);
            }

            await _unitOfWork.SaveChangesAsync();
            await PublishScheduleChangedAsync(userId, activity.Id, previousWeek, budgetLevelsBefore);

            return await _activityService.GetByIdAsync(userId, activity.Id)
                ?? throw new InvalidOperationException("No se pudo recuperar la actividad programada.");
        }

        public async Task MoveToBacklogAsync(Guid userId, Guid activityId)
        {
            var activity = await _unitOfWork.Activities.GetByIdAsync(activityId);
            if (activity is null || activity.UserId != userId)
                return;

            var schedule = await _unitOfWork.ActivitySchedules.GetByActivityIdAsync(activityId);
            if (schedule is null)
                return;

            var previousWeek = schedule.WeekMondayDate;
            var budgetLevelsBefore = await CaptureCommitmentBudgetLevelsAsync(userId, activityId);

            await _unitOfWork.ActivitySchedules.RemoveAsync(schedule);
            await _unitOfWork.SaveChangesAsync();
            await PublishScheduleChangedAsync(userId, activityId, previousWeek, budgetLevelsBefore);
        }

        private async Task<IReadOnlyDictionary<Guid, string>> CaptureCommitmentBudgetLevelsAsync(Guid userId, Guid activityId)
        {
            var commitment = await _unitOfWork.ActivityFinancialCommitments.GetByActivityIdAsync(activityId);

            return commitment is null
                ? new Dictionary<Guid, string>()
                : await _realtimePublisher.CaptureCurrentBudgetLevelsAsync(userId, new[] { commitment.BudgetCategoryId });
        }

        private async Task PublishScheduleChangedAsync(
            Guid userId,
            Guid activityId,
            DateOnly? previousWeek,
            IReadOnlyDictionary<Guid, string> budgetLevelsBefore)
        {
            // Mover una actividad con costo entra o saca su reserva de la semana en curso y cambia el tope
            if (await _unitOfWork.ActivityFinancialCommitments.GetByActivityIdAsync(activityId) is not null)
            {
                await _realtimePublisher.PublishCurrentDailyLimitUpdatedAsync(userId);
                await _realtimePublisher.PublishBudgetThresholdCrossingsAsync(userId, budgetLevelsBefore);
            }

            await _realtimePublisher.PublishWeeklyActivitySyncedAsync(userId, activityId, previousWeek);
        }
    }
}