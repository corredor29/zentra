using System.Security.Cryptography;
using Infrastructure.Persistence;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.AspNetCore.TestHost;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Testcontainers.PostgreSql;

namespace IntegrationTests.Support;

// Una sola API y un solo Postgres para toda la suite: cada prueba se aísla creando su propio usuario.
public sealed class ZentraApiFixture : IAsyncLifetime
{
    private readonly PostgreSqlContainer _postgres = new PostgreSqlBuilder("postgres:17-alpine").Build();

    public const string AllowedOrigin = "https://zentra.test";

    public TestClock Clock { get; } = new();

    public WebApplicationFactory<Program> Factory { get; private set; } = null!;

    public async Task InitializeAsync()
    {
        await _postgres.StartAsync();

        var options = new DbContextOptionsBuilder<ZentraDbContext>()
            .UseNpgsql(_postgres.GetConnectionString())
            .UseSnakeCaseNamingConvention()
            .Options;
        await using (var context = new ZentraDbContext(options))
            await context.Database.MigrateAsync();

        Factory = CreateFactory();
    }

    // El límite por defecto es tan alto que no interfiere: todas las pruebas comparten la misma dirección.
    public WebApplicationFactory<Program> CreateFactory(int credentialsPerMinute = 100_000)
        => new WebApplicationFactory<Program>().WithWebHostBuilder(builder =>
        {
            builder.UseEnvironment("Testing");
            builder.UseSetting("ConnectionStrings:DefaultConnection", _postgres.GetConnectionString());
            builder.UseSetting("JwtSettings:SecretKey", Convert.ToBase64String(RandomNumberGenerator.GetBytes(64)));
            builder.UseSetting("Cors:AllowedOrigins:0", AllowedOrigin);
            builder.UseSetting("RateLimiting:CredentialsPerMinute", credentialsPerMinute.ToString());
            builder.UseSetting("RateLimiting:DevicesPerMinute", "100000");
            builder.ConfigureTestServices(services => services.AddSingleton<TimeProvider>(Clock));
        });

    public async Task DisposeAsync()
    {
        if (Factory is not null)
            await Factory.DisposeAsync();
        await _postgres.DisposeAsync();
    }

    public async Task<T> QueryAsync<T>(Func<ZentraDbContext, Task<T>> query)
    {
        using var scope = Factory.Services.CreateScope();
        return await query(scope.ServiceProvider.GetRequiredService<ZentraDbContext>());
    }
}

[CollectionDefinition(Name)]
public sealed class ApiCollection : ICollectionFixture<ZentraApiFixture>
{
    public const string Name = "api";
}

public sealed class TestClock : TimeProvider
{
    public DateTimeOffset? Fixed { get; set; }

    public override DateTimeOffset GetUtcNow() => Fixed ?? base.GetUtcNow();
}
