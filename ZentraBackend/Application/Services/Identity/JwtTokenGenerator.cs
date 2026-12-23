using System;
using System.Security.Cryptography;
using System.Text;
using System.Text.Json;
using Application.Contracts.Services.Identity;
using Domain.Entities.Identity;

namespace Application.Services.Identity
{
    public class JwtTokenGenerator : IJwtTokenGenerator
    {
        private readonly string _secretKey;

        public JwtTokenGenerator(JwtSettings settings)
        {
            _secretKey = settings.SecretKey;
        }

        public (string AccessToken, string JwtId, DateTimeOffset ExpiresAt) GenerateAccessToken(User user, Guid userDeviceId)
        {
            var jwtId = Guid.NewGuid().ToString();
            var expiresAt = DateTimeOffset.UtcNow.AddHours(2);

            var headerJson = JsonSerializer.Serialize(new { alg = "HS256", typ = "JWT" });
            var payloadJson = JsonSerializer.Serialize(new
            {
                sub = user.Id.ToString(),
                email = user.Email.Value,
                name = user.FullName.Value,
                device_id = userDeviceId.ToString(),
                jti = jwtId,
                exp = expiresAt.ToUnixTimeSeconds()
            });

            var headerBase64 = Base64UrlEncode(Encoding.UTF8.GetBytes(headerJson));
            var payloadBase64 = Base64UrlEncode(Encoding.UTF8.GetBytes(payloadJson));
            var unsignedToken = $"{headerBase64}.{payloadBase64}";

            using var hmac = new HMACSHA256(Encoding.UTF8.GetBytes(_secretKey));
            var signatureBytes = hmac.ComputeHash(Encoding.UTF8.GetBytes(unsignedToken));
            var signatureBase64 = Base64UrlEncode(signatureBytes);

            return ($"{unsignedToken}.{signatureBase64}", jwtId, expiresAt);
        }

        public string GenerateRefreshToken()
        {
            return Convert.ToBase64String(RandomNumberGenerator.GetBytes(64));
        }

        public string ComputeSha256Hash(string rawToken)
        {
            var bytes = SHA256.HashData(Encoding.UTF8.GetBytes(rawToken));
            return Convert.ToHexString(bytes);
        }

        private static string Base64UrlEncode(byte[] input)
        {
            return Convert.ToBase64String(input)
                .TrimEnd('=')
                .Replace('+', '-')
                .Replace('/', '_');
        }
    }
}