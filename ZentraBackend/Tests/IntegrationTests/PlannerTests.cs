using System.Net;
using IntegrationTests.Support;

namespace IntegrationTests;

[Collection(ApiCollection.Name)]
public class PlannerTests(ZentraApiFixture fixture) : IDisposable
{
    public void Dispose() => fixture.Clock.Fixed = null;

    [Fact]
    public async Task El_tablero_semanal_muestra_actividades_y_marca_sobrecarga()
    {
        var user = await TestUser.RegisterAsync(fixture);
        await user.Post("/api/productivity/activities",
            new { title = "Proyecto", estimatedDurationMinutes = 481, weekMondayDate = "2026-12-07", dayOfWeek = 3 });
        await user.Post("/api/productivity/activities", new { title = "Algún día" });

        var board = await user.Get("/api/productivity/planner/2026-12-07");

        Assert.Contains("Proyecto", board.GetRawText());
        Assert.Contains("Algún día", System.Text.RegularExpressions.Regex.Unescape(board.GetRawText()));
        var overloaded = board.GetProperty("days").EnumerateArray().Where(d => d.GetProperty("isOverloaded").GetBoolean()).ToList();
        Assert.Single(overloaded);
        await user.Get("/api/productivity/planner/no-es-fecha", HttpStatusCode.BadRequest);
    }

    [Fact]
    public async Task Completar_una_actividad_con_costo_genera_la_transaccion()
    {
        fixture.Clock.Fixed = new DateTimeOffset(2026, 12, 10, 15, 0, 0, TimeSpan.Zero);
        var user = await TestUser.RegisterAsync(fixture);
        var account = await user.CreateAccount();
        var category = await user.CreateCategory("Comida");
        var period = await user.OpenPeriod(2026, 12);
        var activity = await user.Post("/api/productivity/activities",
            new { title = "Cena", reservedAmount = 40_000m, budgetCategoryId = category, weekMondayDate = "2026-12-07", dayOfWeek = 4 });

        var completed = await user.Post("/api/productivity/activities/complete",
            new { activityId = activity.Id(), financialAccountIdForPayment = account });

        Assert.True(completed.GetProperty("isFinanciallyExecuted").GetBoolean());
        var transactions = await user.Get($"/api/transactions/periods/{period}");
        Assert.Equal(40_000m, Assert.Single(transactions.EnumerateArray()).Money("totalAmount"));
    }

    [Fact]
    public async Task Etiquetas_subtareas_y_tiempo_se_asocian_a_la_actividad()
    {
        var user = await TestUser.RegisterAsync(fixture);
        var activity = (await user.Post("/api/productivity/activities", new { title = "Estudiar", subtasks = new[] { "Leer" } })).Id();
        var tag = await user.Post("/api/productivity/tags", new { name = "Urgente" }, HttpStatusCode.Created);

        await user.Put($"/api/productivity/activities/{activity}/tags", new { tagIds = new[] { tag.Id() } }, HttpStatusCode.NoContent);
        await user.Post("/api/productivity/activities/subtasks", new { activityId = activity, description = "Resumir", stepOrder = 2 });
        await user.Post("/api/productivity/activities/time-logs",
            new { activityId = activity, startedAt = "2026-12-10T08:00:00-05:00", endedAt = "2026-12-10T08:30:00-05:00" });

        Assert.Equal("Urgente", (await user.Get($"/api/productivity/activities/{activity}/tags"))[0].Text("name"));
        Assert.Equal(2, (await user.Get($"/api/productivity/activities/{activity}/subtasks")).GetArrayLength());
        Assert.Equal(30, (await user.Get($"/api/productivity/activities/{activity}/time-logs/total")).GetProperty("totalMinutes").GetInt32());
    }
}
