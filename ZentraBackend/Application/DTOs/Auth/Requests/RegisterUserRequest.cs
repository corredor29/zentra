namespace Application.DTOs.Auth.Requests
{
    public record RegisterUserRequest(
        string Email,
        string Password,
        string FullName,
        string PreferredCurrency = "COP",
        string TimezoneId = "America/Bogota"
    );
}