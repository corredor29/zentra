using System;

namespace Domain.ValueObjects.Identity.UserDevice
{
    public record DeviceIdentifier
    {
        public string Value { get; }

        public DeviceIdentifier(string value)
        {
            if (value is null)
                throw new ArgumentNullException(nameof(value));

            var trimmed = value.Trim();

            if (string.IsNullOrWhiteSpace(trimmed))
                throw new ArgumentException("Device identifier cannot be empty.");

            if (trimmed.Length > 150)
                throw new ArgumentException("Device identifier cannot exceed 150 characters.");

            Value = trimmed;
        }
    }
}