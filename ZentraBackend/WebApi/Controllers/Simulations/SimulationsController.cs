using System;
using System.Linq;
using System.Threading.Tasks;
using Application.Contracts.Services.Simulations;
using Application.DTOs.Simulations.Requests;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using WebApi.Mappings;

namespace WebApi.Controllers.Simulations
{
    [Authorize]
    [Route("api/simulations")]
    public class SimulationsController : BaseApiController
    {
        private readonly ISimulationScenarioService _scenarioService;
        private readonly ISimulationParameterItemService _parameterItemService;
        private readonly ISimulationCategoryCutService _categoryCutService;

        public SimulationsController(
            ISimulationScenarioService scenarioService,
            ISimulationParameterItemService parameterItemService,
            ISimulationCategoryCutService categoryCutService)
        {
            _scenarioService = scenarioService;
            _parameterItemService = parameterItemService;
            _categoryCutService = categoryCutService;
        }

        [HttpPost("purchase")]
        public async Task<IActionResult> SimulatePurchase([FromBody] SimulatePurchaseScenarioRequest request)
            => Ok(await _scenarioService.SimulateAndSavePurchaseScenarioAsync(GetCurrentUserId(), request));

        [HttpPost("category-cuts/calculate")]
        public async Task<IActionResult> CalculateCategoryCuts([FromBody] CalculateCategoryCutsRequest request)
            => Ok(await _categoryCutService.CalculateOptimalCutsAsync(GetCurrentUserId(), request.MonthlyPeriodId, request.MonthlyShortfall));

        [HttpGet("periods/{periodId:guid}")]
        public async Task<IActionResult> GetScenariosByPeriod(Guid periodId)
            => Ok(await _scenarioService.GetByMonthlyPeriodIdAsync(GetCurrentUserId(), periodId));

        [HttpGet("{scenarioId:guid}/category-cuts")]
        public async Task<IActionResult> GetScenarioCategoryCuts(Guid scenarioId)
            => Ok(await _categoryCutService.GetByScenarioIdAsync(GetCurrentUserId(), scenarioId));

        [HttpGet("{scenarioId:guid}/parameters")]
        public async Task<IActionResult> GetScenarioParameters(Guid scenarioId)
        {
            var parameters = await _parameterItemService.GetByScenarioIdAsync(GetCurrentUserId(), scenarioId);
            return Ok(parameters.Select(p => p.ToResponse()));
        }

        [HttpDelete("{scenarioId:guid}")]
        public async Task<IActionResult> DeleteScenario(Guid scenarioId)
        {
            await _scenarioService.DeleteScenarioAsync(GetCurrentUserId(), scenarioId);
            return NoContent();
        }
    }
}
