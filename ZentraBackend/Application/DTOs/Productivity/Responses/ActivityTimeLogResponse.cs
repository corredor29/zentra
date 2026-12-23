using System;

namespace Application.DTOs.Productivity.Responses
{
    public record ActivityTimeLogResponse(
        Guid Id,
        Guid ActivityId,
        DateTimeOffset StartedAt,
        DateTimeOffset EndedAt,
        int ActualMinutes
    );
}
