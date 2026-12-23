using System;
using System.Security.Claims;
using System.Threading.Tasks;
using Application.Contracts.Services.Identity;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.SignalR;

namespace WebApi.Hubs
{
    [Authorize]
    public class ZentraRealtimeHub : Hub
    {
        private readonly ISignalrConnectionService _connectionService;

        public static string GroupForUser(Guid userId) => $"user-{userId}";

        public ZentraRealtimeHub(ISignalrConnectionService connectionService)
        {
            _connectionService = connectionService;
        }

        public override async Task OnConnectedAsync()
        {
            var userIdClaim = Context.User?.FindFirst(ClaimTypes.NameIdentifier)?.Value
                           ?? Context.User?.FindFirst("sub")?.Value;

            var deviceIdClaim = Context.User?.FindFirst("device_id")?.Value;

            if (Guid.TryParse(userIdClaim, out var userId))
            {
                Guid? deviceId = Guid.TryParse(deviceIdClaim, out var parsedDevice) ? parsedDevice : null;

                // Primero el grupo: el cliente ya se cree conectado y perdería los eventos emitidos durante la escritura en la base
                await Groups.AddToGroupAsync(Context.ConnectionId, GroupForUser(userId));
                await _connectionService.RegisterConnectionAsync(Context.ConnectionId, userId, deviceId);
            }

            await base.OnConnectedAsync();
        }

        public override async Task OnDisconnectedAsync(Exception? exception)
        {
            await _connectionService.RemoveConnectionAsync(Context.ConnectionId);
            await base.OnDisconnectedAsync(exception);
        }
    }
}