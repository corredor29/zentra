using System.Net;
using System.Net.Http.Headers;
using System.Net.Http.Json;
using System.Text.Json;

namespace IntegrationTests.Support;

public static class JsonExtensions
{
    public static Guid Id(this JsonElement json, string property = "id") => json.GetProperty(property).GetGuid();
    public static string Text(this JsonElement json, string property) => json.GetProperty(property).GetString()!;
    public static decimal Money(this JsonElement json, string property) => json.GetProperty(property).GetDecimal();
    public static bool IsNull(this JsonElement json, string property) => json.GetProperty(property).ValueKind == JsonValueKind.Null;
}

// Usuario recién registrado con atajos para preparar datos por HTTP, igual que lo haría un cliente real.
public sealed class TestUser
{
    public const string Password = "Test1234!";
    public const string NequiPackage = "com.nequi.MobileApp";

    private readonly HttpClient _http;

    private TestUser(HttpClient http, string email, JsonElement tokens)
    {
        _http = http;
        Email = email;
        Tokens = tokens;
    }

    public string Email { get; }
    public JsonElement Tokens { get; }
    public string AccessToken => Tokens.Text("accessToken");
    public Guid UserId => Tokens.Id("userId");

    public static async Task<TestUser> RegisterAsync(ZentraApiFixture fixture)
    {
        var http = fixture.Factory.CreateClient();
        var email = $"{Guid.NewGuid():N}@zentra.test";
        var tokens = await SendAsync(http, HttpMethod.Post, "/api/auth/register",
            new { email, password = Password, fullName = "Usuario de Prueba" }, HttpStatusCode.OK, null);
        return new TestUser(http, email, tokens);
    }

    public Task<JsonElement> Get(string url, HttpStatusCode expected = HttpStatusCode.OK)
        => SendAsync(_http, HttpMethod.Get, url, null, expected, AccessToken);

    public Task<JsonElement> Post(string url, object? body = null, HttpStatusCode expected = HttpStatusCode.OK)
        => SendAsync(_http, HttpMethod.Post, url, body, expected, AccessToken);

    public Task<JsonElement> Put(string url, object body, HttpStatusCode expected = HttpStatusCode.OK)
        => SendAsync(_http, HttpMethod.Put, url, body, expected, AccessToken);

    public Task<JsonElement> Patch(string url, HttpStatusCode expected = HttpStatusCode.NoContent)
        => SendAsync(_http, HttpMethod.Patch, url, null, expected, AccessToken);

    public Task<JsonElement> Delete(string url, HttpStatusCode expected = HttpStatusCode.NoContent)
        => SendAsync(_http, HttpMethod.Delete, url, null, expected, AccessToken);

    public Task<JsonElement> Anonymous(string url, object body, HttpStatusCode expected = HttpStatusCode.OK)
        => SendAsync(_http, HttpMethod.Post, url, body, expected, null);

    public Task<JsonElement> Login(string deviceIdentifier, string platform = "WEB_DESKTOP", string password = Password, HttpStatusCode expected = HttpStatusCode.OK)
        => Anonymous("/api/auth/login",
            new { email = Email, password, deviceName = "Equipo", devicePlatform = platform, deviceIdentifier }, expected);

    public async Task<Guid> CreateAccount(string name = "Nequi")
    {
        var types = await Get("/api/catalogs/account-types");
        var institution = await Get($"/api/catalogs/institutions/by-package/{NequiPackage}");
        var account = await Post("/api/catalogs/accounts",
            new { accountTypeId = types[0].Id(), institutionId = institution.Id(), name, initialBalance = 0m });
        return account.Id();
    }

    public async Task<Guid> CreateCategory(string name, bool cuttable = false)
    {
        var groups = await Get("/api/catalogs/category-groups");
        var group = groups.EnumerateArray().First(g => g.GetProperty("isCuttableInSimulator").GetBoolean() == cuttable);
        return (await Post("/api/budgets/categories", new { categoryGroupId = group.Id(), name })).Id();
    }

    public async Task<Guid> OpenPeriod(int year, int month)
        => (await Post("/api/budgets/periods/open-or-get", new { year, month }, HttpStatusCode.Created)).Id("periodId");

    public async Task<Guid> SetBudget(Guid periodId, Guid categoryId, decimal limit)
        => (await Post("/api/budgets/category-budgets/upsert",
            new { monthlyPeriodId = periodId, categoryId, initialAssignedLimit = limit, alertThresholdPercent = 80 })).Id("categoryBudgetId");

    public Task<JsonElement> Spend(Guid periodId, Guid accountId, decimal amount, Guid? categoryId = null, DateTimeOffset? occurredAt = null,
        Guid? savingsGoalId = null, Guid? debtInstallmentId = null, HttpStatusCode expected = HttpStatusCode.OK)
        => Post("/api/transactions", new
        {
            monthlyPeriodId = periodId,
            financialAccountId = accountId,
            description = "Gasto",
            totalAmount = amount,
            isInflow = false,
            merchantId = (Guid?)null,
            categorySplits = categoryId is null ? null : new[] { new { categoryId, allocatedAmount = amount } },
            savingsGoalId,
            debtInstallmentId,
            occurredAt
        }, expected);

    // Para carreras: devuelve el estado sin exigir uno concreto.
    public async Task<HttpStatusCode> TrySpend(Guid periodId, Guid accountId, decimal amount, Guid categoryId)
    {
        using var request = new HttpRequestMessage(HttpMethod.Post, "/api/transactions");
        request.Headers.Authorization = new AuthenticationHeaderValue("Bearer", AccessToken);
        request.Content = JsonContent.Create(new
        {
            monthlyPeriodId = periodId, financialAccountId = accountId, description = "Gasto", totalAmount = amount, isInflow = false,
            merchantId = (Guid?)null, categorySplits = new[] { new { categoryId, allocatedAmount = amount } }
        });
        using var response = await _http.SendAsync(request);
        return response.StatusCode;
    }

    public Task<JsonElement> GetAs(string accessToken, string url, HttpStatusCode expected)
        => SendAsync(_http, HttpMethod.Get, url, null, expected, accessToken);

    public Task<JsonElement> DailyLimit(Guid periodId)
        => Post($"/api/budgets/periods/{periodId}/daily-snapshots/recalculate");

    private static async Task<JsonElement> SendAsync(
        HttpClient http, HttpMethod method, string url, object? body, HttpStatusCode expected, string? token)
    {
        using var request = new HttpRequestMessage(method, url);
        if (body is not null) request.Content = JsonContent.Create(body);
        if (token is not null) request.Headers.Authorization = new AuthenticationHeaderValue("Bearer", token);

        using var response = await http.SendAsync(request);
        var text = await response.Content.ReadAsStringAsync();
        Assert.True(response.StatusCode == expected,
            $"{method} {url}: se esperaba {(int)expected} y llegó {(int)response.StatusCode}. {text}");

        return string.IsNullOrWhiteSpace(text) || !text.TrimStart().StartsWith('{') && !text.TrimStart().StartsWith('[')
            ? default
            : JsonDocument.Parse(text).RootElement.Clone();
    }
}
