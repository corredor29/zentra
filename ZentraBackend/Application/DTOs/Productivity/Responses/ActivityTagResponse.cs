using System;

namespace Application.DTOs.Productivity.Responses
{
    public record ActivityTagResponse(
        Guid Id,
        string Name,
        string ColorHex
    );
}