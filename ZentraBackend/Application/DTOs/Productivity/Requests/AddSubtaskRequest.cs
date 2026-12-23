using System;

namespace Application.DTOs.Productivity.Requests
{
    public record AddSubtaskRequest(
        Guid ActivityId,
        string Description,
        int StepOrder = 1
    );
}
