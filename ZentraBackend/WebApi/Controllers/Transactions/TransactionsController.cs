using System;
using System.Threading.Tasks;
using Application.Contracts.Services.Transactions;
using Application.DTOs.Transactions.Requests;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;
using WebApi.Middleware;

namespace WebApi.Controllers.Transactions
{
    [Route("api/transactions")]
    public class TransactionsController : BaseApiController
    {
        private readonly ITransactionService _transactionService;
        private readonly ITransactionCategorySplitService _categorySplitService;
        private readonly IMobileNotificationLogService _notificationLogService;

        public TransactionsController(
            ITransactionService transactionService,
            ITransactionCategorySplitService categorySplitService,
            IMobileNotificationLogService notificationLogService)
        {
            _transactionService = transactionService;
            _categorySplitService = categorySplitService;
            _notificationLogService = notificationLogService;
        }

        [Authorize]
        [HttpGet("periods/{periodId:guid}")]
        public async Task<IActionResult> GetTransactionsByPeriod(Guid periodId)
            => Ok(await _transactionService.GetByMonthlyPeriodIdAsync(GetCurrentUserId(), periodId));

        [Authorize]
        [HttpGet("{transactionId:guid}")]
        public async Task<IActionResult> GetTransactionById(Guid transactionId)
        {
            var res = await _transactionService.GetByIdAsync(GetCurrentUserId(), transactionId);
            return res is null ? NotFound() : Ok(res);
        }

        [Authorize]
        [HttpGet("{transactionId:guid}/category-splits")]
        public async Task<IActionResult> GetTransactionSplits(Guid transactionId)
            => Ok(await _categorySplitService.GetByTransactionIdAsync(GetCurrentUserId(), transactionId));

        [Authorize]
        [HttpPost]
        public async Task<IActionResult> RegisterTransaction([FromBody] RegisterTransactionRequest request)
            => Ok(await _transactionService.RegisterAsync(GetCurrentUserId(), request));

        [Authorize]
        [HttpDelete("{transactionId:guid}")]
        public async Task<IActionResult> DeleteTransaction(Guid transactionId)
        {
            await _transactionService.DeleteAsync(GetCurrentUserId(), transactionId);
            return NoContent();
        }

        [AllowAnonymous]
        [EnableRateLimiting(RateLimitPolicies.Devices)]
        [HttpPost("webhook/mobile-notification")]
        public async Task<IActionResult> CaptureMobileNotification([FromBody] CaptureMobileNotificationRequest request)
            => Ok(await _notificationLogService.CaptureAsync(request));

        [Authorize]
        [HttpGet("mobile-notifications/pending")]
        public async Task<IActionResult> GetPendingNotifications()
            => Ok(await _notificationLogService.GetUnreconciledByUserIdAsync(GetCurrentUserId()));

        [Authorize]
        [HttpPost("mobile-notifications/reconcile")]
        public async Task<IActionResult> ReconcileNotification([FromBody] ReconcileMobileNotificationRequest request)
            => Ok(await _notificationLogService.ReconcileAsync(GetCurrentUserId(), request));

        [Authorize]
        [HttpDelete("mobile-notifications/{notificationLogId:guid}")]
        public async Task<IActionResult> DismissNotification(Guid notificationLogId)
        {
            await _notificationLogService.DismissAsync(GetCurrentUserId(), notificationLogId);
            return NoContent();
        }
    }
}
