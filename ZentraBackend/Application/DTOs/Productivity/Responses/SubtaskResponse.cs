using System;

namespace Application.DTOs.Productivity.Responses
{
    public record SubtaskResponse(
        Guid Id,
        int StepOrder,
        string Description,
        bool IsDone
    );
}