namespace Application.DTOs.Auth.Requests
{
    public record RefreshTokenRequest(
        string AccessToken,
        string RefreshToken,
        string DeviceIdentifier
    );
}