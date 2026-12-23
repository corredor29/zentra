namespace Application.DTOs.Auth.Requests
{
    public record RegisterUserRequest(
        string Email,
        string Password,
        string FullName,
        string PreferredCurrency = "COP",
        string TimezoneId = "America/Bogota",
        string DeviceName = "Dispositivo Inicial",
        string DevicePlatform = "WEB_DESKTOP",
        string? DeviceIdentifier = null
    );
}