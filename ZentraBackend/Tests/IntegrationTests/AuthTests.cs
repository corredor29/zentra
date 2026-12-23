using System.Net;
using IntegrationTests.Support;
using Microsoft.EntityFrameworkCore;

namespace IntegrationTests;

[Collection(ApiCollection.Name)]
public class AuthTests(ZentraApiFixture fixture)
{
    [Fact]
    public async Task Endpoints_protegidos_rechazan_peticiones_sin_token()
    {
        var response = await fixture.Factory.CreateClient().GetAsync("/api/budgets/categories");

        Assert.Equal(HttpStatusCode.Unauthorized, response.StatusCode);
    }

    [Fact]
    public async Task Registro_rechaza_correo_repetido_y_zona_horaria_invalida()
    {
        var user = await TestUser.RegisterAsync(fixture);

        await user.Anonymous("/api/auth/register",
            new { email = user.Email, password = TestUser.Password, fullName = "Otro" }, HttpStatusCode.BadRequest);
        await user.Anonymous("/api/auth/register",
            new { email = "zona@zentra.test", password = TestUser.Password, fullName = "Otro", timezoneId = "Marte/Olympus" }, HttpStatusCode.BadRequest);
    }

    [Fact]
    public async Task Registro_deja_vinculado_el_equipo_desde_el_que_se_crea_la_cuenta()
    {
        var user = await TestUser.RegisterAsync(fixture);

        var tokens = await user.Anonymous("/api/auth/register", new
        {
            email = $"{Guid.NewGuid():N}@zentra.test", password = TestUser.Password, fullName = "Ana",
            deviceName = "POCO", devicePlatform = "ANDROID_APK", deviceIdentifier = "poco"
        });

        Assert.NotEmpty(tokens.Text("webhookSecretKey"));
        var device = Assert.Single((await user.GetAs(tokens.Text("accessToken"), "/api/auth/devices", HttpStatusCode.OK)).EnumerateArray());
        Assert.Equal("poco", device.Text("deviceIdentifier"));
    }

    [Fact]
    public async Task Registro_rechaza_contrasenas_cortas()
    {
        var user = await TestUser.RegisterAsync(fixture);

        await user.Anonymous("/api/auth/register",
            new { email = "corta@zentra.test", password = "1234567", fullName = "Ana" }, HttpStatusCode.BadRequest);
    }

    [Fact]
    public async Task Login_con_clave_incorrecta_devuelve_401()
    {
        var user = await TestUser.RegisterAsync(fixture);

        await user.Login("pc", password: "incorrecta", expected: HttpStatusCode.Unauthorized);
    }

    [Fact]
    public async Task Reusar_un_refresh_token_viejo_cierra_la_sesion_del_dispositivo()
    {
        var user = await TestUser.RegisterAsync(fixture);
        var login = await user.Login("pc");
        var request = new { accessToken = login.Text("accessToken"), refreshToken = login.Text("refreshToken"), deviceIdentifier = "pc" };

        var rotated = await user.Anonymous("/api/auth/refresh-token", request);

        Assert.NotEqual(request.refreshToken, rotated.Text("refreshToken"));

        await fixture.QueryAsync(db => db.UserRefreshTokens.Where(t => t.UserId == user.UserId)
            .ExecuteUpdateAsync(s => s.SetProperty(t => t.CreatedAt, DateTimeOffset.UtcNow.AddMinutes(-5))));
        await user.Anonymous("/api/auth/refresh-token", request, HttpStatusCode.Unauthorized);
        await user.Anonymous("/api/auth/refresh-token",
            new { accessToken = "x", refreshToken = rotated.Text("refreshToken"), deviceIdentifier = "pc" }, HttpStatusCode.Unauthorized);
    }

    [Fact]
    public async Task Reintentar_enseguida_un_refresco_cuya_respuesta_se_perdio_conserva_la_sesion()
    {
        var user = await TestUser.RegisterAsync(fixture);
        var login = await user.Login("pc");
        var request = new { accessToken = login.Text("accessToken"), refreshToken = login.Text("refreshToken"), deviceIdentifier = "pc" };
        await user.Anonymous("/api/auth/refresh-token", request);

        var retried = await user.Anonymous("/api/auth/refresh-token", request);

        await user.GetAs(retried.Text("accessToken"), "/api/auth/devices", HttpStatusCode.OK);
    }

    [Fact]
    public async Task Revocar_un_dispositivo_corta_su_acceso_de_inmediato()
    {
        var user = await TestUser.RegisterAsync(fixture);
        var login = await user.Login("robado");
        await user.GetAs(login.Text("accessToken"), "/api/auth/devices", HttpStatusCode.OK);

        await user.Delete($"/api/auth/devices/{login.Id("userDeviceId")}");

        await user.GetAs(login.Text("accessToken"), "/api/auth/devices", HttpStatusCode.Unauthorized);
        await user.Anonymous("/api/auth/refresh-token",
            new { accessToken = "x", refreshToken = login.Text("refreshToken"), deviceIdentifier = "robado" }, HttpStatusCode.Unauthorized);
        await user.Get("/api/auth/devices");
    }

    [Fact]
    public async Task Cerrar_todas_las_sesiones_invalida_los_refresh_tokens()
    {
        var user = await TestUser.RegisterAsync(fixture);
        var login = await user.Login("pc");

        await user.Post("/api/auth/logout-all", expected: HttpStatusCode.NoContent);

        await user.Anonymous("/api/auth/refresh-token",
            new { accessToken = login.Text("accessToken"), refreshToken = login.Text("refreshToken"), deviceIdentifier = "pc" },
            HttpStatusCode.Unauthorized);
    }

    [Fact]
    public async Task Listar_dispositivos_no_expone_secretos()
    {
        var user = await TestUser.RegisterAsync(fixture);
        await user.Login("poco", "ANDROID_APK");

        var devices = await user.Get("/api/auth/devices");

        Assert.Equal(2, devices.GetArrayLength());
        Assert.DoesNotContain("secret", devices.GetRawText(), StringComparison.OrdinalIgnoreCase);
        Assert.DoesNotContain("hash", devices.GetRawText(), StringComparison.OrdinalIgnoreCase);
    }
}
