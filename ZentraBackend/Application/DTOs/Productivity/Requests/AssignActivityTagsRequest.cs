using System;
using System.Collections.Generic;

namespace Application.DTOs.Productivity.Requests
{
    public record AssignActivityTagsRequest(
        IReadOnlyList<Guid> TagIds
    );
}
