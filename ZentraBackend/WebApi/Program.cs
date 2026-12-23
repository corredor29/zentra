using System;
using System.Text;
using System.Threading.Tasks;
using Application.Contracts.Services.Identity;
using Application;
using Infrastructure;
using Infrastructure.Persistence;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Application.Contracts.Services.Realtime;
using Application.Services.Identity;
using Microsoft.AspNetCore.Builder;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;
using Microsoft.Extensions.Logging;
using Microsoft.IdentityModel.Tokens;
using Microsoft.OpenApi.Models;
using WebApi.Hubs;
using WebApi.Middleware;
using WebApi.Realtime;
using WebApi.Seeders;

var builder = WebApplication.CreateBuilder(args);

// 1. Capas Application e Infrastructure
builder.Services.AddApplicationServices();
builder.Services.AddInfrastructureServices(builder.Configuration);

// 2. Controladores y SignalR
builder.Services.AddControllers();
builder.Services.AddSignalR();
builder.Services.AddSingleton<IRealtimeNotifier, SignalRRealtimeNotifier>();
builder.Services.AddExceptionHandler<GlobalExceptionHandler>();

// 3. Configuración de CORS (Para Frontend Web y APK Android)
var allowedOrigins = builder.Configuration.GetSection("Cors:AllowedOrigins").Get<string[]>() ?? [];
var isDevelopment = builder.Environment.IsDevelopment();
builder.Services.AddCors(options =>
{
    options.AddPolicy("ZentraCorsPolicy", policy =>
    {
        policy.SetIsOriginAllowed(origin => allowedOrigins.Contains(origin, StringComparer.OrdinalIgnoreCase)
                                         || (isDevelopment && new Uri(origin).IsLoopback))
              .AllowAnyHeader()
              .AllowAnyMethod()
              .AllowCredentials();
    });
});

// 4. Autenticación JWT Bearer
var secretKey = builder.Configuration["JwtSettings:SecretKey"]
                ?? throw new InvalidOperationException("No se encontró 'JwtSettings:SecretKey' en la configuración.");

if (Encoding.UTF8.GetByteCount(secretKey) < 32)
    throw new InvalidOperationException("'JwtSettings:SecretKey' debe tener al menos 32 bytes.");

// La misma llave firma (JwtTokenGenerator) y valida (JwtBearer) los tokens
builder.Services.AddSingleton(new JwtSettings(secretKey));

builder.Services.AddAuthentication(options =>
{
    options.DefaultAuthenticateScheme = JwtBearerDefaults.AuthenticationScheme;
    options.DefaultChallengeScheme = JwtBearerDefaults.AuthenticationScheme;
})
.AddJwtBearer(options =>
{
    options.MapInboundClaims = false;
    options.TokenValidationParameters = new TokenValidationParameters
    {
        ValidateIssuerSigningKey = true,
        IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(secretKey)),
        ValidateIssuer = false,
        ValidateAudience = false,
        ValidateLifetime = true,
        ClockSkew = TimeSpan.Zero
    };

    options.Events = new JwtBearerEvents
    {
        OnMessageReceived = context =>
        {
            var accessToken = context.Request.Query["access_token"];
            var path = context.HttpContext.Request.Path;
            if (!string.IsNullOrEmpty(accessToken) && path.StartsWithSegments("/hubs/zentra"))
            {
                context.Token = accessToken;
            }
            return Task.CompletedTask;
        },

        // El JWT sigue vigente tras revocar el dispositivo: sin esta consulta conservaría el acceso hasta expirar
        OnTokenValidated = async context =>
        {
            var devices = context.HttpContext.RequestServices.GetRequiredService<IUserDeviceService>();
            if (!Guid.TryParse(context.Principal?.FindFirst("sub")?.Value, out var userId) ||
                !Guid.TryParse(context.Principal?.FindFirst("device_id")?.Value, out var deviceId) ||
                !await devices.IsAuthorizedAsync(userId, deviceId))
            {
                context.Fail("El dispositivo fue revocado.");
            }
        }
    };
});

builder.Services.AddAuthorization();
builder.Services.AddZentraRateLimiting(builder.Configuration);
builder.Services.AddHealthChecks().AddDbContextCheck<ZentraDbContext>();

// 5. Swagger con botón Authorize para Bearer Token
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen(c =>
{
    c.SwaggerDoc("v1", new OpenApiInfo
    {
        Title = "Zentra Financial & Productivity API",
        Version = "v1",
        Description = "Arquitectura Hexagonal en 4FN - Finanzas Personales, Simulador de Decisiones y Planificador Semanal."
    });

    c.AddSecurityDefinition("Bearer", new OpenApiSecurityScheme
    {
        Description = "Ingresa solo el token JWT, sin el prefijo Bearer.",
        Name = "Authorization",
        In = ParameterLocation.Header,
        Type = SecuritySchemeType.Http,
        Scheme = "bearer",
        BearerFormat = "JWT"
    });

    c.AddSecurityRequirement(new OpenApiSecurityRequirement
    {
        {
            new OpenApiSecurityScheme
            {
                Reference = new OpenApiReference
                {
                    Type = ReferenceType.SecurityScheme,
                    Id = "Bearer"
                }
            },
            Array.Empty<string>()
        }
    });
});

var app = builder.Build();

// Ejecutar Seeder de catálogos cuando la BD ya tenga las migraciones aplicadas
using (var scope = app.Services.CreateScope())
{
    var dbContext = scope.ServiceProvider.GetRequiredService<ZentraDbContext>();
    try
    {
        if (await dbContext.Database.CanConnectAsync())
        {
            await DatabaseSeeder.SeedCatalogsAsync(dbContext);

            // Ninguna conexión sobrevive a un reinicio; las filas que quedaron tras una caída son obsoletas
            dbContext.SignalrConnections.RemoveRange(await dbContext.SignalrConnections.ToListAsync());
            await dbContext.SaveChangesAsync();
        }
    }
    catch (Exception ex)
    {
        // Si aún no se ha corrido 'dotnet ef database update', continúa sin bloquear el arranque
        app.Logger.LogWarning(ex, "No se pudieron sembrar los catálogos. Verifica que el esquema de la base de datos exista.");
    }
}

app.UseExceptionHandler(_ => { });

if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseCors("ZentraCorsPolicy");
app.UseRateLimiter();
app.UseAuthentication();
app.UseAuthorization();

app.MapControllers();
app.MapHealthChecks("/health");
app.MapHub<ZentraRealtimeHub>("/hubs/zentra");

app.Run();