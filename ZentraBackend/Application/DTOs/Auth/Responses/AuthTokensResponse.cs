using System;

namespace Application.DTOs.Auth.Responses
{
    public record AuthTokensResponse(
        Guid UserId,
        string Email,
        string FullName,
        string AccessToken,
        string RefreshToken,
        DateTimeOffset ExpiresAt,
        Guid UserDeviceId,
        string? WebhookSecretKey
    );
}