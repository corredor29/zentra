using System;
using System.Threading.RateLimiting;
using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;

namespace WebApi.Middleware
{
    public static class RateLimitPolicies
    {
        public const string Credentials = "credentials";
        public const string Devices = "devices";
    }

    public static class RateLimiting
    {
        public static IServiceCollection AddZentraRateLimiting(this IServiceCollection services, IConfiguration configuration)
        {
            var credentialsPerMinute = configuration.GetValue("RateLimiting:CredentialsPerMinute", 10);
            var devicesPerMinute = configuration.GetValue("RateLimiting:DevicesPerMinute", 120);

            return services.AddRateLimiter(options =>
            {
                options.RejectionStatusCode = StatusCodes.Status429TooManyRequests;
                options.OnRejected = async (context, token) =>
                    await context.HttpContext.Response.WriteAsJsonAsync(new ProblemDetails
                    {
                        Status = StatusCodes.Status429TooManyRequests,
                        Title = "Demasiados intentos",
                        Detail = "Espera un minuto antes de volver a intentarlo."
                    }, token);

                AddPerAddressPolicy(options, RateLimitPolicies.Credentials, credentialsPerMinute);
                AddPerAddressPolicy(options, RateLimitPolicies.Devices, devicesPerMinute);
            });
        }

        private static void AddPerAddressPolicy(RateLimiterOptions options, string policy, int permitsPerMinute)
            => options.AddPolicy(policy, context => RateLimitPartition.GetFixedWindowLimiter(
                context.Connection.RemoteIpAddress?.ToString() ?? "desconocida",
                _ => new FixedWindowRateLimiterOptions
                {
                    PermitLimit = permitsPerMinute,
                    Window = TimeSpan.FromMinutes(1)
                }));
    }
}
