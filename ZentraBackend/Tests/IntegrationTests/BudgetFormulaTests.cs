using System.Net;
using System.Text.Json;
using IntegrationTests.Support;
using Microsoft.EntityFrameworkCore;

namespace IntegrationTests;

[Collection(ApiCollection.Name)]
public class BudgetFormulaTests(ZentraApiFixture fixture) : IDisposable
{
    // Jueves 10 de diciembre, 10:00 en Bogotá: quedan 22 días del mes y la semana empezó el lunes 7.
    private static readonly DateTimeOffset Dec10 = new(2026, 12, 10, 15, 0, 0, TimeSpan.Zero);
    private static readonly DateTimeOffset Dec5 = new(2026, 12, 5, 15, 0, 0, TimeSpan.Zero);

    public void Dispose() => fixture.Clock.Fixed = null;

    [Fact]
    public async Task Tope_diario_se_adapta_al_ahorro_y_al_exceso()
    {
        var (user, account, food, _, period) = await ArrangeAsync();
        AssertLimit(await user.DailyLimit(period), limit: 100_000m, spent: 0m, days: 22);

        await user.Spend(period, account, 220_000m, food, Dec5);
        AssertLimit(await user.DailyLimit(period), limit: 90_000m, spent: 0m, days: 22);

        await user.Spend(period, account, 50_000m, food, Dec10);
        var afterSpendingToday = await user.DailyLimit(period);
        AssertLimit(afterSpendingToday, limit: 90_000m, spent: 50_000m, days: 22);
        Assert.Equal(40_000m, afterSpendingToday.Money("remainingToday"));

        fixture.Clock.Fixed = Dec10.AddDays(1);
        AssertLimit(await user.DailyLimit(period), limit: 91_904.76m, spent: 0m, days: 21);

        await user.Spend(period, account, 300_000m, occurredAt: Dec5);
        AssertLimit(await user.DailyLimit(period), limit: 77_619.05m, spent: 0m, days: 21);
    }

    [Fact]
    public async Task Solo_las_reservas_de_la_semana_en_curso_bajan_el_tope()
    {
        var (user, _, food, _, period) = await ArrangeAsync();
        var activity = await user.Post("/api/productivity/activities",
            new { title = "Viaje", reservedAmount = 220_000m, budgetCategoryId = food });
        Assert.Equal(0m, (await user.DailyLimit(period)).Money("totalCommittedInWeek"));

        await ScheduleAsync(user, activity.Id(), "2026-12-14");
        Assert.Equal(0m, (await user.DailyLimit(period)).Money("totalCommittedInWeek"));

        await ScheduleAsync(user, activity.Id(), "2026-12-07");
        var reserved = await user.DailyLimit(period);
        Assert.Equal(220_000m, reserved.Money("totalCommittedInWeek"));
        AssertLimit(reserved, limit: 90_000m, spent: 0m, days: 22);
    }

    [Fact]
    public async Task Abonar_a_una_meta_no_consume_presupuesto_pero_un_gasto_sin_categoria_si()
    {
        var (user, account, _, _, period) = await ArrangeAsync();
        var goal = await CreateGoalAsync(user, account);

        await user.Spend(period, account, 100_000m, occurredAt: Dec10, savingsGoalId: goal);
        AssertLimit(await user.DailyLimit(period), limit: 100_000m, spent: 0m, days: 22);

        await user.Spend(period, account, 21_000m, occurredAt: Dec10);
        AssertLimit(await user.DailyLimit(period), limit: 100_000m, spent: 21_000m, days: 22);
    }

    [Fact]
    public async Task El_dia_financiero_sigue_la_zona_horaria_del_usuario()
    {
        var (user, account, food, _, period) = await ArrangeAsync();

        // 1 de enero 02:00 UTC todavía es 31 de diciembre a las 21:00 en Bogotá.
        fixture.Clock.Fixed = new DateTimeOffset(2027, 1, 1, 2, 0, 0, TimeSpan.Zero);
        await user.Spend(period, account, 1_000m, food, new DateTimeOffset(2026, 12, 31, 20, 30, 0, TimeSpan.FromHours(-5)));

        var lastDay = await user.DailyLimit(period);
        Assert.Equal("2026-12-31", lastDay.Text("date"));
        Assert.Equal(1, lastDay.GetProperty("remainingDaysInMonth").GetInt32());
        Assert.Equal(1_000m, lastDay.Money("spentToday"));
    }

    [Fact]
    public async Task Un_mes_pasado_no_guarda_fotos_del_mes_actual()
    {
        var (user, _, _, _, period) = await ArrangeAsync();
        fixture.Clock.Fixed = new DateTimeOffset(2027, 1, 10, 15, 0, 0, TimeSpan.Zero);

        var past = await user.DailyLimit(period);

        Assert.Equal(0m, past.Money("safeToSpendToday"));
        var dates = await fixture.QueryAsync(db => db.DailySpendingSnapshots
            .Where(s => s.MonthlyPeriodId == period).Select(s => s.SnapshotDate).ToListAsync());
        Assert.NotEmpty(dates);
        Assert.All(dates, d => Assert.Equal((2026, 12), (d.Year, d.Month)));
    }

    [Fact]
    public async Task Flujo_libre_incluye_metas_y_no_sube_al_pagar_ni_abonar()
    {
        var (user, account, _, _, period) = await ArrangeAsync();
        await user.Post("/api/budgets/periods/incomes",
            new { monthlyPeriodId = period, targetAccountId = account, sourceName = "Salario", expectedAmount = 5_000_000m, expectedDay = 1 });
        var debtTypes = await user.Get("/api/debts-and-goals/debt-types");
        var debt = await user.Post("/api/debts-and-goals/debts", new
        {
            debtTypeId = debtTypes[0].Id(), creditorName = "Banco", principalAmount = 1_200_000m,
            interestRateMonthly = 0m, totalInstallments = 12, firstInstallmentDueDate = "2026-12-15"
        });
        var goal = await CreateGoalAsync(user, account);
        await AssertBaseZeroAsync(user);

        var installments = await user.Get($"/api/debts-and-goals/debts/{debt.Id()}/installments");
        await user.Patch($"/api/debts-and-goals/installments/{installments[0].Id()}/pay", HttpStatusCode.OK);
        await AssertBaseZeroAsync(user);

        await user.Spend(period, account, 300_000m, occurredAt: Dec10, savingsGoalId: goal);
        await AssertBaseZeroAsync(user);
    }

    [Fact]
    public async Task Las_cuotas_generadas_suman_el_capital_exacto()
    {
        var user = await TestUser.RegisterAsync(fixture);
        var debtTypes = await user.Get("/api/debts-and-goals/debt-types");

        var debt = await user.Post("/api/debts-and-goals/debts", new
        {
            debtTypeId = debtTypes[0].Id(), creditorName = "Banco", principalAmount = 1_000_000m,
            interestRateMonthly = 2.1m, totalInstallments = 7, firstInstallmentDueDate = "2026-12-15"
        });

        var installments = await user.Get($"/api/debts-and-goals/debts/{debt.Id()}/installments");
        Assert.Equal(7, installments.GetArrayLength());
        Assert.Equal(1_000_000m, installments.EnumerateArray().Sum(i => i.Money("principalPortion")));
    }

    private async Task<(TestUser User, Guid Account, Guid Food, Guid Fun, Guid Period)> ArrangeAsync()
    {
        fixture.Clock.Fixed = Dec10;
        var user = await TestUser.RegisterAsync(fixture);
        var account = await user.CreateAccount();
        var food = await user.CreateCategory("Comida");
        var fun = await user.CreateCategory("Ocio");
        var period = await user.OpenPeriod(2026, 12);
        await user.SetBudget(period, food, 2_000_000m);
        await user.SetBudget(period, fun, 200_000m);
        return (user, account, food, fun, period);
    }

    private static async Task<Guid> CreateGoalAsync(TestUser user, Guid account)
        => (await user.Post("/api/debts-and-goals/savings-goals",
            new { holdingAccountId = account, itemName = "Moto", totalTargetCost = 1_200_000m, desiredPurchaseDate = "2027-05-20" })).Id();

    private static Task ScheduleAsync(TestUser user, Guid activityId, string monday)
        => user.Post("/api/productivity/planner/schedule",
            new { activityId, weekMondayDate = monday, dayOfWeek = 5, listSortOrder = 1 });

    private static void AssertLimit(JsonElement status, decimal limit, decimal spent, int days)
    {
        Assert.Equal(limit, status.Money("safeToSpendToday"));
        Assert.Equal(spent, status.Money("spentToday"));
        Assert.Equal(days, status.GetProperty("remainingDaysInMonth").GetInt32());
    }

    // 5.000.000 de ingreso - 2.200.000 de categorías - 100.000 de cuota - 200.000 de meta
    private static async Task AssertBaseZeroAsync(TestUser user)
    {
        var dashboard = await user.Get("/api/budgets/periods/2026/12/dashboard");
        Assert.Equal(100_000m, dashboard.Money("totalDebtInstallmentsThisMonth"));
        Assert.Equal(200_000m, dashboard.Money("totalSavingsGoalsThisMonth"));
        Assert.Equal(2_500_000m, dashboard.Money("unassignedFreeCashFlow"));
    }
}
