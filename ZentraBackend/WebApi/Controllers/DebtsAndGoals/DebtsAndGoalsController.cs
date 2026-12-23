using System;
using System.Linq;
using System.Threading.Tasks;
using Application.Contracts.Services.DebtsAndGoals;
using Application.Contracts.Services.Transactions;
using Application.DTOs.DebtsAndGoals.Requests;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using WebApi.Mappings;

namespace WebApi.Controllers.DebtsAndGoals
{
    [Authorize]
    [Route("api/debts-and-goals")]
    public class DebtsAndGoalsController : BaseApiController
    {
        private readonly IDebtTypeService _debtTypeService;
        private readonly IDebtService _debtService;
        private readonly ICreditCardProfileService _creditCardProfileService;
        private readonly IDebtInstallmentService _installmentService;
        private readonly ISavingsGoalService _savingsGoalService;
        private readonly ISavingsGoalMilestoneService _milestoneService;
        private readonly ITransactionDebtSettlementService _debtSettlementService;
        private readonly ITransactionGoalDepositService _goalDepositService;

        public DebtsAndGoalsController(
            IDebtTypeService debtTypeService,
            IDebtService debtService,
            ICreditCardProfileService creditCardProfileService,
            IDebtInstallmentService installmentService,
            ISavingsGoalService savingsGoalService,
            ISavingsGoalMilestoneService milestoneService,
            ITransactionDebtSettlementService debtSettlementService,
            ITransactionGoalDepositService goalDepositService)
        {
            _debtTypeService = debtTypeService;
            _debtService = debtService;
            _creditCardProfileService = creditCardProfileService;
            _installmentService = installmentService;
            _savingsGoalService = savingsGoalService;
            _milestoneService = milestoneService;
            _debtSettlementService = debtSettlementService;
            _goalDepositService = goalDepositService;
        }

        // Debt Types
        [HttpGet("debt-types")]
        public async Task<IActionResult> GetDebtTypes()
        {
            var debtTypes = await _debtTypeService.GetAllAsync();
            return Ok(debtTypes.Select(d => d.ToResponse()));
        }

        [HttpGet("debt-types/{id:guid}")]
        public async Task<IActionResult> GetDebtTypeById(Guid id)
        {
            var debtType = await _debtTypeService.GetByIdAsync(id);
            return debtType is null ? NotFound() : Ok(debtType.ToResponse());
        }

        [HttpGet("debt-types/by-code/{code}")]
        public async Task<IActionResult> GetDebtTypeByCode(string code)
        {
            var debtType = await _debtTypeService.GetByCodeAsync(code);
            return debtType is null ? NotFound() : Ok(debtType.ToResponse());
        }

        // Debts
        [HttpGet("debts")]
        public async Task<IActionResult> GetActiveDebts()
            => Ok(await _debtService.GetActiveByUserIdAsync(GetCurrentUserId()));

        [HttpGet("debts/{debtId:guid}")]
        public async Task<IActionResult> GetDebtById(Guid debtId)
        {
            var res = await _debtService.GetByIdAsync(GetCurrentUserId(), debtId);
            return res is null ? NotFound() : Ok(res);
        }

        [HttpPost("debts")]
        public async Task<IActionResult> CreateDebt([FromBody] CreateDebtRequest request)
            => Ok(await _debtService.CreateWithScheduleAsync(GetCurrentUserId(), request));

        [HttpPatch("debts/{debtId:guid}/settle")]
        public async Task<IActionResult> SettleDebt(Guid debtId)
        {
            await _debtService.MarkAsSettledAsync(GetCurrentUserId(), debtId);
            return NoContent();
        }

        // Credit Card Profiles
        [HttpGet("debts/{debtId:guid}/credit-card-profile")]
        public async Task<IActionResult> GetCreditCardProfile(Guid debtId)
        {
            var profile = await _creditCardProfileService.GetByDebtIdAsync(GetCurrentUserId(), debtId);
            return profile is null ? NotFound() : Ok(profile.ToResponse());
        }

        [HttpGet("accounts/{accountId:guid}/credit-card-profile")]
        public async Task<IActionResult> GetCreditCardProfileByAccount(Guid accountId)
        {
            var profile = await _creditCardProfileService.GetByFinancialAccountIdAsync(GetCurrentUserId(), accountId);
            return profile is null ? NotFound() : Ok(profile.ToResponse());
        }

        [HttpPut("debts/{debtId:guid}/credit-card-profile")]
        public async Task<IActionResult> UpsertCreditCardProfile(Guid debtId, [FromBody] CreditCardProfileRequest request)
            => Ok((await _creditCardProfileService.CreateOrUpdateAsync(GetCurrentUserId(), debtId, request)).ToResponse());

        // Installments
        [HttpGet("debts/{debtId:guid}/installments")]
        public async Task<IActionResult> GetInstallments(Guid debtId)
            => Ok(await _installmentService.GetByDebtIdAsync(GetCurrentUserId(), debtId));

        [HttpGet("installments/unpaid/{year:int}/{month:int}")]
        public async Task<IActionResult> GetUnpaidInstallmentsByMonth(int year, int month)
            => Ok(await _installmentService.GetUnpaidByMonthAsync(GetCurrentUserId(), year, month));

        [HttpPatch("installments/{installmentId:guid}/pay")]
        public async Task<IActionResult> PayInstallment(Guid installmentId)
        {
            var res = await _installmentService.MarkAsPaidAsync(GetCurrentUserId(), installmentId);
            return res is null ? NotFound() : Ok(res);
        }

        [HttpGet("installments/{installmentId:guid}/settlements")]
        public async Task<IActionResult> GetInstallmentSettlements(Guid installmentId)
        {
            var settlements = await _debtSettlementService.GetByDebtInstallmentIdAsync(GetCurrentUserId(), installmentId);
            return Ok(settlements.Select(s => s.ToResponse()));
        }

        // Savings Goals
        [HttpGet("savings-goals")]
        public async Task<IActionResult> GetActiveSavingsGoals()
            => Ok(await _savingsGoalService.GetActiveByUserIdAsync(GetCurrentUserId()));

        [HttpGet("savings-goals/{goalId:guid}")]
        public async Task<IActionResult> GetSavingsGoalById(Guid goalId)
        {
            var res = await _savingsGoalService.GetByIdAsync(GetCurrentUserId(), goalId);
            return res is null ? NotFound() : Ok(res);
        }

        [HttpPost("savings-goals")]
        public async Task<IActionResult> CreateSavingsGoal([FromBody] CreateSavingsGoalRequest request)
            => Ok(await _savingsGoalService.CreateAsync(GetCurrentUserId(), request));

        [HttpPatch("savings-goals/{goalId:guid}/achieve")]
        public async Task<IActionResult> AchieveGoal(Guid goalId)
        {
            await _savingsGoalService.MarkAsAchievedAsync(GetCurrentUserId(), goalId);
            return NoContent();
        }

        [HttpGet("savings-goals/{goalId:guid}/deposits")]
        public async Task<IActionResult> GetGoalDeposits(Guid goalId)
        {
            var deposits = await _goalDepositService.GetBySavingsGoalIdAsync(GetCurrentUserId(), goalId);
            return Ok(deposits.Select(d => d.ToResponse()));
        }

        [HttpGet("savings-goals/{goalId:guid}/total-saved")]
        public async Task<IActionResult> GetGoalTotalSaved(Guid goalId)
            => Ok(new { totalSaved = await _goalDepositService.GetTotalSavedForGoalAsync(GetCurrentUserId(), goalId) });

        // Milestones
        [HttpGet("savings-goals/{goalId:guid}/milestones")]
        public async Task<IActionResult> GetMilestones(Guid goalId)
            => Ok(await _milestoneService.GetBySavingsGoalIdAsync(GetCurrentUserId(), goalId));

        [HttpPost("savings-goals/milestones")]
        public async Task<IActionResult> AddMilestone([FromBody] AddSavingsGoalMilestoneRequest request)
            => Ok(await _milestoneService.AddMilestoneAsync(GetCurrentUserId(), request));

        [HttpPatch("savings-goals/milestones/{milestoneId:guid}/reach")]
        public async Task<IActionResult> ReachMilestone(Guid milestoneId)
        {
            var res = await _milestoneService.MarkAsReachedAsync(GetCurrentUserId(), milestoneId);
            return res is null ? NotFound() : Ok(res);
        }
    }
}
