using System.Net;
using IntegrationTests.Support;

namespace IntegrationTests;

[Collection(ApiCollection.Name)]
public class BudgetRulesTests(ZentraApiFixture fixture)
{
    [Fact]
    public async Task Un_gasto_que_supera_la_categoria_exige_reasignar_saldo()
    {
        var (user, account, food, period, foodBudget) = await ArrangeAsync();
        var fun = await user.CreateCategory("Ocio");
        var funBudget = await user.SetBudget(period, fun, 50_000m);
        await user.Spend(period, account, 100_000m, food);

        var rejected = await user.Spend(period, account, 20_000m, food, expected: HttpStatusCode.Conflict);
        Assert.Equal("BUDGET_OVERDRAFT", rejected.Text("code"));
        Assert.Equal(20_000m, rejected.Money("excess"));
        Assert.Equal(foodBudget, rejected.Id("categoryBudgetId"));

        await user.Post("/api/budgets/reallocations",
            new { fromCategoryBudgetId = funBudget, toCategoryBudgetId = foodBudget, movedAmount = 20_000m, reason = "Cubrir comida" });
        await user.Spend(period, account, 20_000m, food);
    }

    [Fact]
    public async Task Dos_gastos_simultaneos_no_pueden_gastar_el_mismo_saldo()
    {
        var (user, account, food, period, _) = await ArrangeAsync();

        var results = await Task.WhenAll(Enumerable.Range(0, 6).Select(_ => user.TrySpend(period, account, 60_000m, food)));

        Assert.Equal(1, results.Count(r => r == HttpStatusCode.OK));
        Assert.Equal(5, results.Count(r => r == HttpStatusCode.Conflict));
    }

    [Fact]
    public async Task Calcular_el_tope_a_la_vez_desde_varias_pantallas_no_falla()
    {
        var (user, _, _, period, _) = await ArrangeAsync();

        await Task.WhenAll(Enumerable.Range(0, 8).Select(_ => user.DailyLimit(period)));
    }

    [Fact]
    public async Task Un_periodo_cerrado_no_admite_cambios_hasta_reabrirlo()
    {
        var (user, account, food, period, _) = await ArrangeAsync();
        var transaction = await user.Spend(period, account, 1_000m, food);
        await user.Patch($"/api/budgets/periods/{period}/close");

        await user.Spend(period, account, 1_000m, food, expected: HttpStatusCode.BadRequest);
        await user.Delete($"/api/transactions/{transaction.Id()}", HttpStatusCode.BadRequest);
        await user.Post("/api/budgets/category-budgets/upsert",
            new { monthlyPeriodId = period, categoryId = food, initialAssignedLimit = 1m }, HttpStatusCode.BadRequest);

        await user.Patch($"/api/budgets/periods/{period}/reopen");
        await user.Spend(period, account, 1_000m, food);
    }

    [Fact]
    public async Task No_se_aceptan_gastos_con_fecha_futura()
    {
        var (user, account, food, period, _) = await ArrangeAsync();

        await user.Spend(period, account, 1_000m, food, DateTimeOffset.UtcNow.AddDays(1), expected: HttpStatusCode.BadRequest);
    }

    private async Task<(TestUser User, Guid Account, Guid Food, Guid Period, Guid Budget)> ArrangeAsync()
    {
        fixture.Clock.Fixed = null;
        var user = await TestUser.RegisterAsync(fixture);
        var account = await user.CreateAccount();
        var food = await user.CreateCategory("Comida");
        var today = TimeZoneInfo.ConvertTime(DateTimeOffset.UtcNow, TimeZoneInfo.FindSystemTimeZoneById("America/Bogota"));
        var period = await user.OpenPeriod(today.Year, today.Month);
        var budget = await user.SetBudget(period, food, 100_000m);
        return (user, account, food, period, budget);
    }
}
