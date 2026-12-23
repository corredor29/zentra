namespace Application.DTOs.Auth.Requests
{
    public record LoginRequest(
        string Email,
        string Password,
        string DeviceName,
        string DevicePlatform,
        string DeviceIdentifier
    );
}