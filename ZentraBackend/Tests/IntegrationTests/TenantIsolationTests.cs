using System.Net;
using IntegrationTests.Support;

namespace IntegrationTests;

[Collection(ApiCollection.Name)]
public class TenantIsolationTests(ZentraApiFixture fixture)
{
    [Fact]
    public async Task Un_usuario_no_puede_leer_ni_usar_datos_de_otro()
    {
        fixture.Clock.Fixed = null;
        var owner = await TestUser.RegisterAsync(fixture);
        var ownerAccount = await owner.CreateAccount();
        var ownerCategory = await owner.CreateCategory("Comida");
        var ownerPeriod = await owner.OpenPeriod(2026, 12);
        var ownerBudget = await owner.SetBudget(ownerPeriod, ownerCategory, 1000m);
        var debtTypes = await owner.Get("/api/debts-and-goals/debt-types");
        var debt = await owner.Post("/api/debts-and-goals/debts", new
        {
            debtTypeId = debtTypes[0].Id(), creditorName = "Banco", principalAmount = 1200m,
            interestRateMonthly = 0m, totalInstallments = 12, firstInstallmentDueDate = "2026-12-15"
        });
        var installments = await owner.Get($"/api/debts-and-goals/debts/{debt.Id()}/installments");
        var goal = await owner.Post("/api/debts-and-goals/savings-goals",
            new { holdingAccountId = ownerAccount, itemName = "Moto", totalTargetCost = 1000m, desiredPurchaseDate = "2027-05-20" });

        var intruder = await TestUser.RegisterAsync(fixture);
        var account = await intruder.CreateAccount();
        var category = await intruder.CreateCategory("Propia");
        var period = await intruder.OpenPeriod(2026, 12);
        var budget = await intruder.SetBudget(period, category, 1000m);

        await intruder.Get($"/api/debts-and-goals/debts/{debt.Id()}", HttpStatusCode.NotFound);
        await intruder.Spend(ownerPeriod, account, 10m, category, expected: HttpStatusCode.BadRequest);
        await intruder.Spend(period, ownerAccount, 10m, category, expected: HttpStatusCode.BadRequest);
        await intruder.Spend(period, account, 10m, ownerCategory, expected: HttpStatusCode.BadRequest);
        await intruder.Spend(period, account, 10m, debtInstallmentId: installments[0].Id(), expected: HttpStatusCode.BadRequest);
        await intruder.Spend(period, account, 10m, savingsGoalId: goal.Id(), expected: HttpStatusCode.BadRequest);
        await intruder.Post("/api/budgets/reallocations",
            new { fromCategoryBudgetId = budget, toCategoryBudgetId = ownerBudget, movedAmount = 10m, reason = "x" }, HttpStatusCode.BadRequest);
    }
}
