using System.Net;
using System.Text.Json;
using IntegrationTests.Support;

namespace IntegrationTests;

[Collection(ApiCollection.Name)]
public class MobileCaptureTests(ZentraApiFixture fixture)
{
    private const string Pending = "/api/transactions/mobile-notifications/pending";

    [Fact]
    public async Task Comercio_nuevo_queda_pendiente_y_al_conciliarlo_el_siguiente_es_automatico()
    {
        var phone = await ArrangeAsync();

        var first = await phone.Capture("Pagaste $30.000 en Tienda Nueva.");
        Assert.Equal("PENDING_RECONCILIATION", first.Text("outcome"));
        Assert.Equal("Tienda Nueva", first.GetProperty("log").Text("extractedMerchantName"));
        var preventive = await phone.User.DailyLimit(phone.Period);
        Assert.Equal(270_000m, preventive.Money("totalVariableBudgetRemaining"));
        Assert.Equal(30_000m, preventive.Money("pendingUnreconciledAmount"));

        await phone.Reconcile(first);
        var reconciled = await phone.User.DailyLimit(phone.Period);
        Assert.Equal(270_000m, reconciled.Money("totalVariableBudgetRemaining"));
        Assert.Equal(0m, reconciled.Money("pendingUnreconciledAmount"));

        var second = await phone.Capture("Pagaste $20.000 en TIENDA NUEVA");
        Assert.Equal("AUTO_RECONCILED", second.Text("outcome"));
        Assert.False(second.GetProperty("log").IsNull("generatedTransactionId"));
        Assert.Equal(0, (await phone.User.Get(Pending)).GetArrayLength());
        var budget = await phone.User.Get($"/api/budgets/category-budgets/{phone.Budget}");
        Assert.Equal(50_000m, budget.Money("spentAmount"));
    }

    [Fact]
    public async Task Aviso_sin_monto_se_ignora()
    {
        var phone = await ArrangeAsync();

        var ignored = await phone.Capture("Tu clave dinámica es 123456");

        Assert.Equal("IGNORED", ignored.Text("outcome"));
        Assert.Equal(0, (await phone.User.Get(Pending)).GetArrayLength());
    }

    [Fact]
    public async Task Notificacion_repetida_no_se_registra_dos_veces()
    {
        var phone = await ArrangeAsync();

        await phone.Capture("Pagaste $5.000 en Cafe");
        var repeated = await phone.Capture("Pagaste $5.000 en Cafe");

        Assert.Equal("DUPLICATE", repeated.Text("outcome"));
        Assert.Equal(1, (await phone.User.Get(Pending)).GetArrayLength());
    }

    [Fact]
    public async Task Con_dos_cuentas_del_mismo_banco_decide_el_usuario()
    {
        var phone = await ArrangeAsync();
        await phone.Reconcile(await phone.Capture("Pagaste $1.000 en Cafe"));
        await phone.User.CreateAccount("Nequi 2");

        var ambiguous = await phone.Capture("Pagaste $2.000 en Cafe");

        Assert.Equal("PENDING_RECONCILIATION", ambiguous.Text("outcome"));
        Assert.Equal(phone.Category, ambiguous.GetProperty("log").Id("suggestedCategoryId"));
    }

    [Fact]
    public async Task Descartar_restaura_el_tope_y_solo_lo_puede_hacer_el_dueno()
    {
        var phone = await ArrangeAsync();
        var log = (await phone.Capture("Pagaste $5.000 en Cafe")).GetProperty("log").Id("logId");
        var stranger = await TestUser.RegisterAsync(fixture);

        await stranger.Delete($"/api/transactions/mobile-notifications/{log}", HttpStatusCode.BadRequest);
        await phone.User.Delete($"/api/transactions/mobile-notifications/{log}");

        Assert.Equal(300_000m, (await phone.User.DailyLimit(phone.Period)).Money("totalVariableBudgetRemaining"));
    }

    [Fact]
    public async Task Secreto_invalido_devuelve_401()
    {
        var phone = await ArrangeAsync();

        await phone.Capture("Pagaste $1.000 en Cafe", secret: "falso", expected: HttpStatusCode.Unauthorized);
    }

    [Theory]
    [InlineData("Pagaste $45.900 en Exito Calle 10", 45_900, "Exito Calle 10")]
    [InlineData("Compra aprobada por $9.000. en Exito", 9_000, "Exito")]
    [InlineData("Pagaste $1.234.567,50 en Tienda", 1_234_567.50, "Tienda")]
    [InlineData("Cobro por $7.000", 7_000, "Comercio por clasificar")]
    public async Task Extrae_monto_y_comercio(string text, decimal amount, string merchant)
    {
        var phone = await ArrangeAsync();

        var log = (await phone.Capture(text)).GetProperty("log");

        Assert.Equal(amount, log.Money("extractedAmount"));
        Assert.Equal(merchant, log.Text("extractedMerchantName"));
    }

    private async Task<Phone> ArrangeAsync()
    {
        fixture.Clock.Fixed = null;
        var user = await TestUser.RegisterAsync(fixture);
        var deviceId = $"poco-{Guid.NewGuid():N}";
        var login = await user.Login(deviceId, "ANDROID_APK");
        var account = await user.CreateAccount();
        var category = await user.CreateCategory("Mercado");
        var today = TimeZoneInfo.ConvertTime(DateTimeOffset.UtcNow, TimeZoneInfo.FindSystemTimeZoneById("America/Bogota"));
        var period = await user.OpenPeriod(today.Year, today.Month);
        var budget = await user.SetBudget(period, category, 300_000m);
        return new Phone(user, deviceId, login.Text("webhookSecretKey"), account, category, period, budget);
    }

    private sealed record Phone(TestUser User, string DeviceId, string Secret, Guid Account, Guid Category, Guid Period, Guid Budget)
    {
        public Task<JsonElement> Capture(string text, string? secret = null, HttpStatusCode expected = HttpStatusCode.OK)
            => User.Anonymous("/api/transactions/webhook/mobile-notification", new
            {
                deviceIdentifier = DeviceId,
                webhookSecretKey = secret ?? Secret,
                androidPackageName = TestUser.NequiPackage,
                rawNotificationText = text
            }, expected);

        public Task<JsonElement> Reconcile(JsonElement capture)
            => User.Post("/api/transactions/mobile-notifications/reconcile", new
            {
                notificationLogId = capture.GetProperty("log").Id("logId"),
                monthlyPeriodId = Period,
                financialAccountId = Account,
                categoryId = Category
            });
    }
}
