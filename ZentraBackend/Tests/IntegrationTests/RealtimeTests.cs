using System.Collections.Concurrent;
using System.Text.Json;
using Domain.ValueObjects.Identity.SignalrConnection;
using IntegrationTests.Support;
using Microsoft.AspNetCore.Http.Connections;
using Microsoft.AspNetCore.SignalR.Client;
using Microsoft.EntityFrameworkCore;

namespace IntegrationTests;

[Collection(ApiCollection.Name)]
public class RealtimeTests(ZentraApiFixture fixture)
{
    [Fact]
    public async Task Un_gasto_llega_a_todos_los_dispositivos_del_usuario_y_a_nadie_mas()
    {
        var (user, account, category, period) = await ArrangeAsync();
        var stranger = await TestUser.RegisterAsync(fixture);
        await using var pc = await ConnectAsync(user);
        await using var phone = await ConnectAsync(user);
        await using var other = await ConnectAsync(stranger);

        await user.Spend(period, account, 1_000m, category);

        Assert.Equal(1_000m, (await pc.WaitFor("DailyLimitUpdated")).Money("spentToday"));
        Assert.Equal(1_000m, (await phone.WaitFor("DailyLimitUpdated")).Money("spentToday"));
        Assert.Equal(0, other.Count());
    }

    [Fact]
    public async Task La_alerta_de_presupuesto_se_emite_solo_al_empeorar_el_semaforo()
    {
        var (user, account, category, period) = await ArrangeAsync();
        await using var pc = await ConnectAsync(user);

        await user.Spend(period, account, 85_000m, category);
        Assert.Equal("YELLOW", (await pc.WaitFor("BudgetThresholdAlert")).Text("semaphoreStatus"));

        await user.Spend(period, account, 1_000m, category);
        await user.Spend(period, account, 14_000m, category);
        await pc.WaitFor("BudgetThresholdAlert", e => e.Text("semaphoreStatus") == "RED");
        Assert.Equal(2, pc.Count("BudgetThresholdAlert"));

        var inbox = await user.Get("/api/auth/notifications/unread");
        Assert.Equal(2, inbox.GetArrayLength());
    }

    [Fact]
    public async Task Mover_una_actividad_informa_la_semana_anterior_y_la_nueva()
    {
        var (user, _, _, _) = await ArrangeAsync();
        var activity = (await user.Post("/api/productivity/activities",
            new { title = "Mercado", weekMondayDate = "2026-12-07", dayOfWeek = 1 })).Id();
        await using var phone = await ConnectAsync(user);

        await user.Post("/api/productivity/planner/schedule",
            new { activityId = activity, weekMondayDate = "2026-12-14", dayOfWeek = 2, listSortOrder = 1 });

        var synced = await phone.WaitFor("WeeklyActivitySynced");
        Assert.Equal("2026-12-07", synced.Text("previousWeekMondayDate"));
        Assert.Equal("2026-12-14", synced.Text("weekMondayDate"));
    }

    [Fact]
    public async Task Desconectarse_elimina_la_conexion_registrada()
    {
        var (user, _, _, _) = await ArrangeAsync();
        var connection = await ConnectAsync(user);
        Assert.Equal(1, await CountConnectionsAsync(user.UserId));

        await connection.DisposeAsync();

        for (var i = 0; i < 100 && await CountConnectionsAsync(user.UserId) > 0; i++)
            await Task.Delay(50);
        Assert.Equal(0, await CountConnectionsAsync(user.UserId));
    }

    private Task<int> CountConnectionsAsync(Guid userId)
        => fixture.QueryAsync(db => db.SignalrConnections.CountAsync(c => c.UserId == userId));

    private async Task<(TestUser User, Guid Account, Guid Category, Guid Period)> ArrangeAsync()
    {
        fixture.Clock.Fixed = null;
        var user = await TestUser.RegisterAsync(fixture);
        var account = await user.CreateAccount();
        var category = await user.CreateCategory("Comida");
        var today = TimeZoneInfo.ConvertTime(DateTimeOffset.UtcNow, TimeZoneInfo.FindSystemTimeZoneById("America/Bogota"));
        var period = await user.OpenPeriod(today.Year, today.Month);
        await user.SetBudget(period, category, 100_000m);
        return (user, account, category, period);
    }

    private async Task<Listener> ConnectAsync(TestUser user)
    {
        var server = fixture.Factory.Server;
        var connection = new HubConnectionBuilder()
            .WithUrl("http://localhost/hubs/zentra", options =>
            {
                options.Transports = HttpTransportType.WebSockets;
                options.AccessTokenProvider = () => Task.FromResult<string?>(user.AccessToken);
                options.HttpMessageHandlerFactory = _ => server.CreateHandler();
                // Un navegador no puede enviar encabezados en el WebSocket: el token viaja en la query.
                options.WebSocketFactory = async (context, token) =>
                {
                    var uri = new UriBuilder(context.Uri);
                    uri.Query = $"{uri.Query.TrimStart('?')}&access_token={user.AccessToken}";
                    return await server.CreateWebSocketClient().ConnectAsync(uri.Uri, token);
                };
            })
            .Build();

        var listener = new Listener(connection);
        await connection.StartAsync();

        // StartAsync termina antes que OnConnectedAsync en el servidor: sin esta espera el primer evento puede perderse
        var id = new ConnectionId(connection.ConnectionId!);
        for (var i = 0; i < 100; i++)
        {
            if (await fixture.QueryAsync(db => db.SignalrConnections.AnyAsync(c => c.ConnectionId == id)))
                return listener;
            await Task.Delay(50);
        }

        throw new TimeoutException("El servidor no registró la conexión.");
    }

    private sealed class Listener : IAsyncDisposable
    {
        private static readonly string[] EventNames =
            ["DailyLimitUpdated", "MobilePaymentCaptured", "BudgetThresholdAlert", "WeeklyActivitySynced"];

        private readonly HubConnection _connection;
        private readonly ConcurrentQueue<(string Name, JsonElement Data)> _events = new();

        public Listener(HubConnection connection)
        {
            _connection = connection;
            foreach (var name in EventNames)
                connection.On<JsonElement>(name, data => _events.Enqueue((name, data)));
        }

        public int Count(string? name = null) => _events.Count(e => name is null || e.Name == name);

        public async Task<JsonElement> WaitFor(string name, Func<JsonElement, bool>? match = null)
        {
            for (var i = 0; i < 100; i++)
            {
                foreach (var (eventName, data) in _events)
                    if (eventName == name && (match is null || match(data)))
                        return data;
                await Task.Delay(50);
            }

            throw new TimeoutException($"No llegó el evento {name}.");
        }

        public ValueTask DisposeAsync() => _connection.DisposeAsync();
    }
}
