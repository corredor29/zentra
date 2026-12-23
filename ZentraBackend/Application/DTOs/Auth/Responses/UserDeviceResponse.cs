using System;

namespace Application.DTOs.Auth.Responses
{
    public record UserDeviceResponse(
        Guid Id,
        string DeviceName,
        string DevicePlatform,
        string DeviceIdentifier,
        bool IsAuthorized,
        DateTimeOffset LastActiveAt
    );
}
