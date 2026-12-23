using System;
using System.Threading.Tasks;
using Application.DTOs.Productivity.Requests;
using Application.DTOs.Productivity.Responses;

namespace Application.Contracts.Services.Productivity
{
    public interface IActivityScheduleService
    {
        Task<WeeklyPlannerBoardResponse> GetWeeklyBoardAsync(Guid userId, DateOnly weekMondayDate);
        Task<ActivityItemResponse> ScheduleOrRescheduleAsync(Guid userId, ScheduleActivityInWeekRequest request);
        Task MoveToBacklogAsync(Guid userId, Guid activityId);
    }
}