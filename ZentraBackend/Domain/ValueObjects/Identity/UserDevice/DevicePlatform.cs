using System;
using System.Linq;

namespace Domain.ValueObjects.Identity.UserDevice
{
    public record DevicePlatform
    {
        private static readonly string[] AllowedPlatforms = { "ANDROID_APK", "WEB_DESKTOP", "WEB_MOBILE" };

        public string Value { get; }

        public DevicePlatform(string value)
        {
            if (value is null)
                throw new ArgumentNullException(nameof(value));

            var normalized = value.Trim().ToUpperInvariant();

            if (!AllowedPlatforms.Contains(normalized))
                throw new ArgumentException($"Device platform must be one of: {string.Join(", ", AllowedPlatforms)}.");

            Value = normalized;
        }
    }
}