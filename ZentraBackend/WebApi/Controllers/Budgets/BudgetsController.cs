using System;
using System.Linq;
using System.Threading.Tasks;
using Application.Contracts.Services.Budgets;
using Application.Contracts.Services.Realtime;
using Application.DTOs.Budgets.Requests;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using WebApi.Mappings;

namespace WebApi.Controllers.Budgets
{
    [Authorize]
    [Route("api/budgets")]
    public class BudgetsController : BaseApiController
    {
        private readonly ICategoryService _categoryService;
        private readonly IMonthlyPeriodService _monthlyPeriodService;
        private readonly IPeriodIncomeSourceService _incomeSourceService;
        private readonly ICategoryBudgetService _categoryBudgetService;
        private readonly IBudgetReallocationService _reallocationService;
        private readonly IDailySpendingSnapshotService _dailySnapshotService;
        private readonly IRealtimeEventPublisher _realtimePublisher;

        public BudgetsController(
            ICategoryService categoryService,
            IMonthlyPeriodService monthlyPeriodService,
            IPeriodIncomeSourceService incomeSourceService,
            ICategoryBudgetService categoryBudgetService,
            IBudgetReallocationService reallocationService,
            IDailySpendingSnapshotService dailySnapshotService,
            IRealtimeEventPublisher realtimePublisher)
        {
            _categoryService = categoryService;
            _monthlyPeriodService = monthlyPeriodService;
            _incomeSourceService = incomeSourceService;
            _categoryBudgetService = categoryBudgetService;
            _reallocationService = reallocationService;
            _dailySnapshotService = dailySnapshotService;
            _realtimePublisher = realtimePublisher;
        }

        // Categories
        [HttpGet("categories")]
        public async Task<IActionResult> GetCategories()
        {
            var categories = await _categoryService.GetActiveByUserIdAsync(GetCurrentUserId());
            return Ok(categories.Select(c => c.ToResponse()));
        }

        [HttpGet("categories/{categoryId:guid}")]
        public async Task<IActionResult> GetCategoryById(Guid categoryId)
        {
            var category = await _categoryService.GetByIdAsync(GetCurrentUserId(), categoryId);
            return category is null ? NotFound() : Ok(category.ToResponse());
        }

        [HttpPost("categories")]
        public async Task<IActionResult> CreateCategory([FromBody] CreateCategoryRequest request)
            => Ok((await _categoryService.CreateAsync(GetCurrentUserId(), request)).ToResponse());

        [HttpPatch("categories/{categoryId:guid}/deactivate")]
        public async Task<IActionResult> DeactivateCategory(Guid categoryId)
        {
            await _categoryService.DeactivateAsync(GetCurrentUserId(), categoryId);
            return NoContent();
        }

        // Monthly Periods & Dashboard
        [HttpPost("periods/open-or-get")]
        public async Task<IActionResult> OpenOrGetPeriod([FromBody] OpenMonthlyPeriodRequest request)
        {
            var (dashboard, created) = await _monthlyPeriodService.OpenOrGetAsync(GetCurrentUserId(), request);
            return created ? StatusCode(201, dashboard) : Ok(dashboard);
        }

        [HttpGet("periods/{year:int}/{month:int}/dashboard")]
        public async Task<IActionResult> GetPeriodDashboard(int year, int month)
        {
            var dashboard = await _monthlyPeriodService.GetDashboardByYearAndMonthAsync(GetCurrentUserId(), year, month);
            return dashboard is null ? NotFound("Periodo mensual no encontrado.") : Ok(dashboard);
        }

        [HttpPatch("periods/{periodId:guid}/close")]
        public async Task<IActionResult> ClosePeriod(Guid periodId)
        {
            await _monthlyPeriodService.ClosePeriodAsync(GetCurrentUserId(), periodId);
            return NoContent();
        }

        [HttpPatch("periods/{periodId:guid}/reopen")]
        public async Task<IActionResult> ReopenPeriod(Guid periodId)
        {
            await _monthlyPeriodService.ReopenPeriodAsync(GetCurrentUserId(), periodId);
            return NoContent();
        }

        // Income Sources
        [HttpGet("periods/{periodId:guid}/incomes")]
        public async Task<IActionResult> GetIncomeSources(Guid periodId)
        {
            var incomes = await _incomeSourceService.GetByMonthlyPeriodIdAsync(GetCurrentUserId(), periodId);
            return Ok(incomes.Select(i => i.ToResponse()));
        }

        [HttpPost("periods/incomes")]
        public async Task<IActionResult> AddIncomeSource([FromBody] AddPeriodIncomeSourceRequest request)
            => Ok((await _incomeSourceService.AddAsync(GetCurrentUserId(), request)).ToResponse());

        [HttpPatch("periods/incomes/{incomeId:guid}/confirm")]
        public async Task<IActionResult> ConfirmIncome(Guid incomeId)
        {
            await _incomeSourceService.ConfirmIncomeAsync(GetCurrentUserId(), incomeId);
            return NoContent();
        }

        // Category Budgets & Reallocations
        [HttpGet("periods/{periodId:guid}/category-budgets")]
        public async Task<IActionResult> GetCategoryBudgets(Guid periodId)
            => Ok(await _categoryBudgetService.GetStatusesByPeriodAsync(GetCurrentUserId(), periodId));

        [HttpGet("category-budgets/{categoryBudgetId:guid}")]
        public async Task<IActionResult> GetCategoryBudgetById(Guid categoryBudgetId)
        {
            var res = await _categoryBudgetService.GetStatusByIdAsync(GetCurrentUserId(), categoryBudgetId);
            return res is null ? NotFound() : Ok(res);
        }

        [HttpPost("category-budgets/upsert")]
        public async Task<IActionResult> UpsertCategoryBudget([FromBody] UpsertCategoryBudgetRequest request)
        {
            var status = await _categoryBudgetService.UpsertAsync(GetCurrentUserId(), request);

            // Se publica aquí porque el cálculo del tope depende de ICategoryBudgetService: hacerlo dentro crearía un ciclo de DI.
            await _realtimePublisher.PublishDailyLimitUpdatedAsync(GetCurrentUserId(), request.MonthlyPeriodId);

            return Ok(status);
        }

        [HttpGet("periods/{periodId:guid}/reallocations")]
        public async Task<IActionResult> GetReallocations(Guid periodId)
        {
            var reallocations = await _reallocationService.GetByMonthlyPeriodIdAsync(GetCurrentUserId(), periodId);
            return Ok(reallocations.Select(r => r.ToResponse()));
        }

        [HttpPost("reallocations")]
        public async Task<IActionResult> ReallocateBudget([FromBody] ReallocateBudgetRequest request)
            => Ok((await _reallocationService.ReallocateAsync(GetCurrentUserId(), request)).ToResponse());

        // Daily Safe to Spend
        [HttpGet("periods/{periodId:guid}/daily-snapshots")]
        public async Task<IActionResult> GetDailySnapshots(Guid periodId)
            => Ok(await _dailySnapshotService.GetHistoryByPeriodAsync(GetCurrentUserId(), periodId));

        [HttpPost("periods/{periodId:guid}/daily-snapshots/recalculate")]
        public async Task<IActionResult> RecalculateTodaySnapshot(Guid periodId)
            => Ok(await _dailySnapshotService.CalculateAndSaveTodaySnapshotAsync(GetCurrentUserId(), periodId));
    }
}
