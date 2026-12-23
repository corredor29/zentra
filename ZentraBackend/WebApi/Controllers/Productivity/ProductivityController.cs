using System;
using System.Linq;
using System.Threading.Tasks;
using Application.Contracts.Services.Productivity;
using Application.DTOs.Productivity.Requests;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using WebApi.Mappings;

namespace WebApi.Controllers.Productivity
{
    [Authorize]
    [Route("api/productivity")]
    public class ProductivityController : BaseApiController
    {
        private readonly IActivityService _activityService;
        private readonly IActivityScheduleService _scheduleService;
        private readonly IActivitySubtaskService _subtaskService;
        private readonly IActivityTagService _tagService;
        private readonly IActivityTagAssignmentService _tagAssignmentService;
        private readonly IActivityTimeLogService _timeLogService;
        private readonly IActivityFinancialCommitmentService _financialCommitmentService;

        public ProductivityController(
            IActivityService activityService,
            IActivityScheduleService scheduleService,
            IActivitySubtaskService subtaskService,
            IActivityTagService tagService,
            IActivityTagAssignmentService tagAssignmentService,
            IActivityTimeLogService timeLogService,
            IActivityFinancialCommitmentService financialCommitmentService)
        {
            _activityService = activityService;
            _scheduleService = scheduleService;
            _subtaskService = subtaskService;
            _tagService = tagService;
            _tagAssignmentService = tagAssignmentService;
            _timeLogService = timeLogService;
            _financialCommitmentService = financialCommitmentService;
        }

        // Tags
        [HttpGet("tags")]
        public async Task<IActionResult> GetTags()
            => Ok(await _tagService.GetByUserIdAsync(GetCurrentUserId()));

        [HttpPost("tags")]
        public async Task<IActionResult> CreateTag([FromBody] CreateActivityTagRequest request)
        {
            var (tag, created) = await _tagService.CreateOrGetByNameAsync(GetCurrentUserId(), request.Name, request.ColorHex);
            return created ? StatusCode(201, tag) : Ok(tag);
        }

        [HttpDelete("tags/{tagId:guid}")]
        public async Task<IActionResult> DeleteTag(Guid tagId)
        {
            await _tagService.DeleteAsync(GetCurrentUserId(), tagId);
            return NoContent();
        }

        [HttpGet("activities/{activityId:guid}/tags")]
        public async Task<IActionResult> GetActivityTags(Guid activityId)
            => Ok(await _tagAssignmentService.GetTagsByActivityIdAsync(GetCurrentUserId(), activityId));

        [HttpPut("activities/{activityId:guid}/tags")]
        public async Task<IActionResult> AssignActivityTags(Guid activityId, [FromBody] AssignActivityTagsRequest request)
        {
            await _tagAssignmentService.AssignTagsToActivityAsync(GetCurrentUserId(), activityId, request.TagIds);
            return NoContent();
        }

        // Activities & Backlog
        [HttpGet("backlog")]
        public async Task<IActionResult> GetBacklog()
            => Ok(await _activityService.GetBacklogByUserIdAsync(GetCurrentUserId()));

        [HttpGet("activities/{activityId:guid}")]
        public async Task<IActionResult> GetActivityById(Guid activityId)
        {
            var res = await _activityService.GetByIdAsync(GetCurrentUserId(), activityId);
            return res is null ? NotFound() : Ok(res);
        }

        [HttpPost("activities")]
        public async Task<IActionResult> CreateActivity([FromBody] CreateActivityRequest request)
            => Ok(await _activityService.CreateAsync(GetCurrentUserId(), request));

        [HttpPost("activities/complete")]
        public async Task<IActionResult> CompleteActivity([FromBody] CompleteActivityRequest request)
            => Ok(await _activityService.CompleteAsync(GetCurrentUserId(), request));

        [HttpDelete("activities/{activityId:guid}")]
        public async Task<IActionResult> DeleteActivity(Guid activityId)
        {
            await _activityService.DeleteAsync(GetCurrentUserId(), activityId);
            return NoContent();
        }

        // Weekly Board (Tablero Lunes a Domingo)
        [HttpGet("planner/{weekMondayDate}")]
        public async Task<IActionResult> GetWeeklyBoard(DateOnly weekMondayDate)
            => Ok(await _scheduleService.GetWeeklyBoardAsync(GetCurrentUserId(), weekMondayDate));

        [HttpPost("planner/schedule")]
        public async Task<IActionResult> ScheduleActivity([FromBody] ScheduleActivityInWeekRequest request)
            => Ok(await _scheduleService.ScheduleOrRescheduleAsync(GetCurrentUserId(), request));

        [HttpPatch("planner/activities/{activityId:guid}/to-backlog")]
        public async Task<IActionResult> MoveToBacklog(Guid activityId)
        {
            await _scheduleService.MoveToBacklogAsync(GetCurrentUserId(), activityId);
            return NoContent();
        }

        // Financial Commitments (Puente Financiero)
        [HttpGet("activities/{activityId:guid}/financial-commitment")]
        public async Task<IActionResult> GetFinancialCommitment(Guid activityId)
        {
            var commitment = await _financialCommitmentService.GetByActivityIdAsync(GetCurrentUserId(), activityId);
            return commitment is null ? NotFound() : Ok(commitment.ToResponse());
        }

        [HttpPut("activities/{activityId:guid}/financial-commitment")]
        public async Task<IActionResult> AssignFinancialCommitment(Guid activityId, [FromBody] AssignFinancialCommitmentRequest request)
        {
            var commitment = await _financialCommitmentService.AssignCommitmentAsync(
                GetCurrentUserId(),
                activityId,
                request.BudgetCategoryId,
                request.ReservedAmount,
                request.LinkedDebtInstallmentId);

            return Ok(commitment.ToResponse());
        }

        [HttpDelete("activities/{activityId:guid}/financial-commitment")]
        public async Task<IActionResult> RemoveFinancialCommitment(Guid activityId)
        {
            await _financialCommitmentService.RemoveCommitmentAsync(GetCurrentUserId(), activityId);
            return NoContent();
        }

        // Subtasks & Time Tracking
        [HttpGet("activities/{activityId:guid}/subtasks")]
        public async Task<IActionResult> GetSubtasks(Guid activityId)
            => Ok(await _subtaskService.GetByActivityIdAsync(GetCurrentUserId(), activityId));

        [HttpPost("activities/subtasks")]
        public async Task<IActionResult> AddSubtask([FromBody] AddSubtaskRequest request)
            => Ok(await _subtaskService.AddSubtaskAsync(GetCurrentUserId(), request.ActivityId, request.Description, request.StepOrder));

        [HttpPatch("activities/subtasks/{subtaskId:guid}/toggle")]
        public async Task<IActionResult> ToggleSubtask(Guid subtaskId)
        {
            var res = await _subtaskService.ToggleDoneAsync(GetCurrentUserId(), subtaskId);
            return res is null ? NotFound() : Ok(res);
        }

        [HttpGet("activities/{activityId:guid}/time-logs")]
        public async Task<IActionResult> GetTimeLogs(Guid activityId)
        {
            var logs = await _timeLogService.GetByActivityIdAsync(GetCurrentUserId(), activityId);
            return Ok(logs.Select(l => l.ToResponse()));
        }

        [HttpGet("activities/{activityId:guid}/time-logs/total")]
        public async Task<IActionResult> GetTotalLoggedMinutes(Guid activityId)
            => Ok(new { totalMinutes = await _timeLogService.GetTotalLoggedMinutesAsync(GetCurrentUserId(), activityId) });

        [HttpPost("activities/time-logs")]
        public async Task<IActionResult> LogTimeSession([FromBody] LogActivityTimeRequest request)
            => Ok((await _timeLogService.LogSessionAsync(GetCurrentUserId(), request.ActivityId, request.StartedAt, request.EndedAt)).ToResponse());
    }
}
