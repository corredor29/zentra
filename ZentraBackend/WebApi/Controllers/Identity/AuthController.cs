using System;
using System.Linq;
using System.Threading.Tasks;
using Application.Contracts.Services.Identity;
using Application.DTOs.Auth.Requests;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;
using WebApi.Mappings;
using WebApi.Middleware;

namespace WebApi.Controllers.Identity
{
    [Route("api/auth")]
    public class AuthController : BaseApiController
    {
        private readonly IUserService _userService;
        private readonly IUserRefreshTokenService _refreshTokenService;
        private readonly IUserDeviceService _deviceService;
        private readonly IRealtimeNotificationService _notificationService;

        public AuthController(
            IUserService userService,
            IUserRefreshTokenService refreshTokenService,
            IUserDeviceService deviceService,
            IRealtimeNotificationService notificationService)
        {
            _userService = userService;
            _refreshTokenService = refreshTokenService;
            _deviceService = deviceService;
            _notificationService = notificationService;
        }

        [AllowAnonymous]
        [EnableRateLimiting(RateLimitPolicies.Credentials)]
        [HttpPost("register")]
        public async Task<IActionResult> Register([FromBody] RegisterUserRequest request)
        {
            var response = await _userService.RegisterAsync(request);
            return Ok(response);
        }

        [AllowAnonymous]
        [EnableRateLimiting(RateLimitPolicies.Credentials)]
        [HttpPost("login")]
        public async Task<IActionResult> Login([FromBody] LoginRequest request)
        {
            var response = await _userService.LoginAsync(request);
            return Ok(response);
        }

        [AllowAnonymous]
        [EnableRateLimiting(RateLimitPolicies.Devices)]
        [HttpPost("refresh-token")]
        public async Task<IActionResult> RefreshToken([FromBody] RefreshTokenRequest request)
        {
            var response = await _refreshTokenService.RefreshTokenAsync(request);
            return Ok(response);
        }

        [Authorize]
        [HttpPost("logout-all")]
        public async Task<IActionResult> LogoutAll()
        {
            await _refreshTokenService.RevokeAllUserTokensAsync(GetCurrentUserId());
            return NoContent();
        }

        [Authorize]
        [HttpDelete("account")]
        public async Task<IActionResult> DeactivateAccount()
        {
            await _userService.DeactivateUserAsync(GetCurrentUserId());
            return NoContent();
        }

        [Authorize]
        [HttpGet("devices")]
        public async Task<IActionResult> GetMyDevices()
        {
            var devices = await _deviceService.GetByUserIdAsync(GetCurrentUserId());
            return Ok(devices.Select(d => d.ToResponse()));
        }

        [Authorize]
        [HttpPost("devices")]
        public async Task<IActionResult> RegisterDevice([FromBody] RegisterDeviceRequest request)
        {
            var (device, webhookSecretKey) = await _deviceService.RegisterOrUpdateDeviceAsync(
                GetCurrentUserId(),
                request.DeviceName,
                request.DevicePlatform,
                request.DeviceIdentifier);

            return Ok(new { device = device.ToResponse(), webhookSecretKey });
        }

        [Authorize]
        [HttpDelete("devices/{deviceId:guid}")]
        public async Task<IActionResult> RevokeDevice(Guid deviceId)
        {
            await _deviceService.RevokeDeviceAsync(GetCurrentUserId(), deviceId);
            return NoContent();
        }

        [Authorize]
        [HttpGet("notifications/unread")]
        public async Task<IActionResult> GetUnreadNotifications()
        {
            var notifications = await _notificationService.GetUnreadByUserIdAsync(GetCurrentUserId());
            return Ok(notifications);
        }

        [Authorize]
        [HttpPatch("notifications/{notificationId:guid}/read")]
        public async Task<IActionResult> MarkNotificationAsRead(Guid notificationId)
        {
            await _notificationService.MarkAsReadAsync(GetCurrentUserId(), notificationId);
            return NoContent();
        }
    }
}
