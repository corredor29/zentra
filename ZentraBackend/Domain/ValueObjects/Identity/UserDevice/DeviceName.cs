using System;

namespace Domain.ValueObjects.Identity.UserDevice
{
    public record DeviceName
    {
        public string Value { get; }

        public DeviceName(string value)
        {
            if (value is null)
                throw new ArgumentNullException(nameof(value));

            var trimmed = value.Trim();

            if (string.IsNullOrWhiteSpace(trimmed))
                throw new ArgumentException("Device name cannot be empty.");

            if (trimmed.Length > 100)
                throw new ArgumentException("Device name cannot exceed 100 characters.");

            Value = trimmed;
        }
    }
}