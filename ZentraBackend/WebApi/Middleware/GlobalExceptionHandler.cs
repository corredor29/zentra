using System;
using System.Threading;
using System.Threading.Tasks;
using Domain.Exceptions;
using Microsoft.AspNetCore.Diagnostics;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.Logging;

namespace WebApi.Middleware
{
    public class GlobalExceptionHandler : IExceptionHandler
    {
        private readonly ILogger<GlobalExceptionHandler> _logger;

        public GlobalExceptionHandler(ILogger<GlobalExceptionHandler> logger)
        {
            _logger = logger;
        }

        public async ValueTask<bool> TryHandleAsync(
            HttpContext httpContext,
            Exception exception,
            CancellationToken cancellationToken)
        {
            var (status, title) = exception switch
            {
                UnauthorizedAccessException => (StatusCodes.Status401Unauthorized, "No autorizado"),
                DomainException => (StatusCodes.Status400BadRequest, "Regla de negocio incumplida"),
                ArgumentException or InvalidOperationException when IsThrownByBusinessLayer(exception)
                    => (StatusCodes.Status400BadRequest, "Solicitud inválida"),
                _ => (StatusCodes.Status500InternalServerError, "Error interno del servidor")
            };

            if (status == StatusCodes.Status500InternalServerError)
                _logger.LogError(exception, "Error no controlado en {Method} {Path}", httpContext.Request.Method, httpContext.Request.Path);

            httpContext.Response.StatusCode = status;
            await httpContext.Response.WriteAsJsonAsync(new ProblemDetails
            {
                Status = status,
                Title = title,
                // Los errores 500 pueden venir de EF Core o Npgsql: su mensaje no debe llegar al cliente.
                Detail = status == StatusCodes.Status500InternalServerError ? null : exception.Message
            }, cancellationToken);

            return true;
        }

        // Los servicios usan estas excepciones para reglas de negocio, pero el framework también las lanza.
        private static bool IsThrownByBusinessLayer(Exception exception)
            => exception.Source is "Application" or "Domain";
    }
}
