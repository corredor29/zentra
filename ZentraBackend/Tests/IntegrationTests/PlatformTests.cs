using System.Net;
using System.Net.Http.Json;
using Application.Contracts.Repositories.Common;
using Domain.Entities.Catalogs;
using Domain.ValueObjects.Catalogs.Merchant;
using IntegrationTests.Support;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Npgsql;

namespace IntegrationTests;

[Collection(ApiCollection.Name)]
public class PlatformTests(ZentraApiFixture fixture)
{
    [Fact]
    public async Task Health_comprueba_la_base_de_datos_sin_pedir_sesion()
    {
        var response = await fixture.Factory.CreateClient().GetAsync("/health");

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        Assert.Equal("Healthy", await response.Content.ReadAsStringAsync());
    }

    [Theory]
    [InlineData(ZentraApiFixture.AllowedOrigin, true)]
    [InlineData("https://sitio-ajeno.test", false)]
    public async Task Cors_solo_autoriza_los_origenes_configurados(string origin, bool allowed)
    {
        using var request = new HttpRequestMessage(HttpMethod.Get, "/health");
        request.Headers.Add("Origin", origin);

        var response = await fixture.Factory.CreateClient().SendAsync(request);

        Assert.Equal(allowed, response.Headers.Contains("Access-Control-Allow-Origin"));
    }

    [Fact]
    public async Task El_login_limita_los_intentos()
    {
        await using var factory = fixture.CreateFactory(credentialsPerMinute: 3);
        var http = factory.CreateClient();
        var body = new { email = "nadie@zentra.test", password = "incorrecta", deviceName = "x", devicePlatform = "WEB_DESKTOP", deviceIdentifier = "x" };

        var statuses = new List<HttpStatusCode>();
        for (var i = 0; i < 4; i++)
            statuses.Add((await http.PostAsJsonAsync("/api/auth/login", body)).StatusCode);

        Assert.All(statuses.Take(3), s => Assert.Equal(HttpStatusCode.Unauthorized, s));
        Assert.Equal(HttpStatusCode.TooManyRequests, statuses[3]);
    }

    [Fact]
    public async Task Un_fallo_a_medias_no_deja_datos_ni_envia_avisos()
    {
        var user = await TestUser.RegisterAsync(fixture);
        using var scope = fixture.Factory.Services.CreateScope();
        var unitOfWork = scope.ServiceProvider.GetRequiredService<IUnitOfWork>();
        var notified = false;

        await Assert.ThrowsAsync<TimeoutException>(() => unitOfWork.ExecuteInTransactionAsync(async () =>
        {
            await unitOfWork.Merchants.AddAsync(new Merchant(user.UserId, new MerchantName("Fantasma"), null));
            await unitOfWork.SaveChangesAsync();
            await unitOfWork.RunAfterCommitAsync(() =>
            {
                notified = true;
                return Task.CompletedTask;
            });
            throw new TimeoutException();
        }));

        Assert.False(notified);
        Assert.Equal(0, await fixture.QueryAsync(db => db.Merchants.CountAsync(m => m.UserId == user.UserId)));
    }

    [Fact]
    public async Task La_base_rechaza_montos_invalidos_aunque_no_pasen_por_la_api()
    {
        var user = await TestUser.RegisterAsync(fixture);
        var account = await user.CreateAccount();
        var period = await user.OpenPeriod(2026, 12);

        var error = await Assert.ThrowsAsync<PostgresException>(() => fixture.QueryAsync(db => db.Database.ExecuteSqlAsync($"""
            INSERT INTO transactions (id, monthly_period_id, financial_account_id, description, total_amount, is_inflow, occurred_at)
            VALUES ({Guid.NewGuid()}, {period}, {account}, 'x', -1, false, now())
            """)));

        Assert.Equal(PostgresErrorCodes.CheckViolation, error.SqlState);
    }
}
