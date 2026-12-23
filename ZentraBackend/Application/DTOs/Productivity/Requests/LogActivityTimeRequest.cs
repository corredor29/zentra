using System;

namespace Application.DTOs.Productivity.Requests
{
    public record LogActivityTimeRequest(
        Guid ActivityId,
        DateTimeOffset StartedAt,
        DateTimeOffset EndedAt
    );
}
