namespace Application.DTOs.Productivity.Requests
{
    public record CreateActivityTagRequest(
        string Name,
        string ColorHex = "#6366F1"
    );
}
