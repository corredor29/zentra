using System.Net;
using System.Text.Json;
using IntegrationTests.Support;
using Microsoft.EntityFrameworkCore;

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
    public async Task Un_reintento_horas_despues_con_el_mismo_identificador_no_duplica_el_pago()
    {
        var phone = await ArrangeAsync();
        await phone.Capture("Pagaste $5.000 en Cafe", eventId: "evt-1");
        await fixture.QueryAsync(db => db.MobileNotificationLogs.Where(l => l.UserDevice.UserId == phone.User.UserId)
            .ExecuteUpdateAsync(s => s.SetProperty(l => l.CapturedAt, DateTimeOffset.UtcNow.AddHours(-6))));

        var retried = await phone.Capture("Pagaste $5.000 en Cafe", eventId: "evt-1");
        var samePurchaseAgain = await phone.Capture("Pagaste $5.000 en Cafe", eventId: "evt-2");

        Assert.Equal("DUPLICATE", retried.Text("outcome"));
        Assert.Equal("PENDING_RECONCILIATION", samePurchaseAgain.Text("outcome"));
        Assert.Equal(2, (await phone.User.Get(Pending)).GetArrayLength());
    }

    [Fact]
    public async Task Conserva_la_hora_real_del_pago_y_corrige_un_reloj_adelantado()
    {
        var phone = await ArrangeAsync();
        var paidAt = new DateTimeOffset(DateTime.UtcNow.Date, TimeSpan.Zero).AddDays(-1);

        var late = await phone.Capture("Pagaste $5.000 en Cafe", eventId: "evt-1", occurredAt: paidAt.ToOffset(TimeSpan.FromHours(-5)));
        var future = await phone.Capture("Pagaste $6.000 en Cafe", eventId: "evt-2", occurredAt: DateTimeOffset.UtcNow.AddDays(3));

        Assert.Equal(paidAt, late.GetProperty("log").GetProperty("capturedAt").GetDateTimeOffset());
        Assert.True(future.GetProperty("log").GetProperty("capturedAt").GetDateTimeOffset() <= DateTimeOffset.UtcNow);
    }

    [Fact]
    public async Task Cerrar_sesion_y_volver_a_entrar_mantiene_la_captura()
    {
        var phone = await ArrangeAsync();
        await phone.User.Delete($"/api/auth/devices/{phone.UserDevice}");
        await phone.Capture("Pagaste $1.000 en Cafe", expected: HttpStatusCode.Unauthorized);

        var login = await phone.User.Login(phone.DeviceId, "ANDROID_APK");

        var captured = await phone.Capture("Pagaste $1.000 en Cafe", secret: login.Text("webhookSecretKey"));
        Assert.Equal("PENDING_RECONCILIATION", captured.Text("outcome"));
    }

    [Fact]
    public async Task Dos_cuentas_en_el_mismo_telefono_capturan_cada_una_lo_suyo()
    {
        var first = await ArrangeAsync();
        var second = await ArrangeAsync(first.DeviceId);

        await first.Capture("Pagaste $1.000 en Cafe");
        await second.Capture("Pagaste $2.000 en Cafe");

        Assert.Equal(1_000m, Assert.Single((await first.User.Get(Pending)).EnumerateArray()).Money("extractedAmount"));
        Assert.Equal(2_000m, Assert.Single((await second.User.Get(Pending)).EnumerateArray()).Money("extractedAmount"));
    }

    [Theory]
    [InlineData("Te enviaron $50.000 desde Bancolombia")]
    [InlineData("Juan te envió $50.000. Ya los tienes en tu cuenta")]
    [InlineData("Recibiste una transferencia por $50.000 de Ana")]
    public async Task El_dinero_recibido_no_se_registra_como_gasto(string text)
    {
        var phone = await ArrangeAsync();

        Assert.Equal("INFLOW_IGNORED", (await phone.Capture(text)).Text("outcome"));
        Assert.Equal(0, (await phone.User.Get(Pending)).GetArrayLength());
    }

    [Fact]
    public async Task Un_pago_que_sobregira_queda_pendiente_en_vez_de_perderse()
    {
        var phone = await ArrangeAsync();
        await phone.Reconcile(await phone.Capture("Pagaste $1.000 en Cafe"));

        var overdraft = await phone.Capture("Pagaste $400.000 en Cafe");

        Assert.Equal("PENDING_RECONCILIATION", overdraft.Text("outcome"));
        await phone.Reconcile(overdraft, HttpStatusCode.Conflict);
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

    private async Task<Phone> ArrangeAsync(string? existingDeviceId = null)
    {
        fixture.Clock.Fixed = null;
        var user = await TestUser.RegisterAsync(fixture);
        var deviceId = existingDeviceId ?? $"poco-{Guid.NewGuid():N}";
        var login = await user.Login(deviceId, "ANDROID_APK");
        var account = await user.CreateAccount();
        var category = await user.CreateCategory("Mercado");
        var today = TimeZoneInfo.ConvertTime(DateTimeOffset.UtcNow, TimeZoneInfo.FindSystemTimeZoneById("America/Bogota"));
        var period = await user.OpenPeriod(today.Year, today.Month);
        var budget = await user.SetBudget(period, category, 300_000m);
        return new Phone(user, deviceId, login.Id("userDeviceId"), login.Text("webhookSecretKey"), account, category, period, budget);
    }

    private sealed record Phone(TestUser User, string DeviceId, Guid UserDevice, string Secret, Guid Account, Guid Category, Guid Period, Guid Budget)
    {
        public Task<JsonElement> Capture(string text, string? secret = null, HttpStatusCode expected = HttpStatusCode.OK,
            string? eventId = null, DateTimeOffset? occurredAt = null)
            => User.Anonymous("/api/transactions/webhook/mobile-notification", new
            {
                deviceIdentifier = DeviceId,
                webhookSecretKey = secret ?? Secret,
                androidPackageName = TestUser.NequiPackage,
                rawNotificationText = text,
                clientEventId = eventId,
                occurredAt
            }, expected);

        public Task<JsonElement> Reconcile(JsonElement capture, HttpStatusCode expected = HttpStatusCode.OK)
            => User.Post("/api/transactions/mobile-notifications/reconcile", new
            {
                notificationLogId = capture.GetProperty("log").Id("logId"),
                monthlyPeriodId = Period,
                financialAccountId = Account,
                categoryId = Category
            }, expected);
    }
}
