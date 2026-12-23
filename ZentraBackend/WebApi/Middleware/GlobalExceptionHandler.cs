using System;
using System.Threading;
using System.Threading.Tasks;
using Domain.Exceptions;
using Microsoft.AspNetCore.Diagnostics;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;
using Npgsql;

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
                BudgetOverdraftException => (StatusCodes.Status409Conflict, "Presupuesto insuficiente"),
                DbUpdateException { InnerException: PostgresException { SqlState: PostgresErrorCodes.UniqueViolation } }
                    => (StatusCodes.Status409Conflict, "El registro ya existe"),
                DomainException => (StatusCodes.Status400BadRequest, "Regla de negocio incumplida"),
                ArgumentException or InvalidOperationException when IsThrownByBusinessLayer(exception)
                    => (StatusCodes.Status400BadRequest, "Solicitud inválida"),
                _ => (StatusCodes.Status500InternalServerError, "Error interno del servidor")
            };

            if (status == StatusCodes.Status500InternalServerError)
                _logger.LogError(exception, "Error no controlado en {Method} {Path}", httpContext.Request.Method, httpContext.Request.Path);

            var problem = new ProblemDetails
            {
                Status = status,
                Title = title,
                // Los errores 500 pueden venir de EF Core o Npgsql: su mensaje no debe llegar al cliente.
                Detail = status == StatusCodes.Status500InternalServerError || exception is DbUpdateException ? null : exception.Message
            };

            if (exception is BudgetOverdraftException overdraft)
            {
                problem.Extensions["code"] = "BUDGET_OVERDRAFT";
                problem.Extensions["categoryBudgetId"] = overdraft.CategoryBudgetId;
                problem.Extensions["excess"] = overdraft.Excess;
            }

            httpContext.Response.StatusCode = status;
            await httpContext.Response.WriteAsJsonAsync(problem, cancellationToken);

            return true;
        }

        // Los servicios usan estas excepciones para reglas de negocio, pero el framework también las lanza.
        private static bool IsThrownByBusinessLayer(Exception exception)
            => exception.Source is "Application" or "Domain";
    }
}
