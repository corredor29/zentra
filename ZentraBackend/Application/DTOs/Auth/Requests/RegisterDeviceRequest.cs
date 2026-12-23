namespace Application.DTOs.Auth.Requests
{
    public record RegisterDeviceRequest(
        string DeviceName,
        string DevicePlatform,
        string DeviceIdentifier
    );
}
