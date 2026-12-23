using System;
using Domain.Common;
using Domain.ValueObjects.Identity.User;

namespace Domain.Entities.Identity
{
    public class User : BaseEntity
    {
        public Email Email { get; private set; } = null!;
        public PasswordHash PasswordHash { get; private set; } = null!;
        public FullName FullName { get; private set; } = null!;
        public PreferredCurrency PreferredCurrency { get; private set; } = null!;
        public TimezoneId TimezoneId { get; private set; } = null!;
        public bool IsActive { get; private set; }
        public DateTimeOffset CreatedAt { get; private set; }

        private User() { }

        public User(
            Email email,
            PasswordHash passwordHash,
            FullName fullName,
            PreferredCurrency? preferredCurrency = null,
            TimezoneId? timezoneId = null)
        {
            Email = email ?? throw new ArgumentNullException(nameof(email));
            PasswordHash = passwordHash ?? throw new ArgumentNullException(nameof(passwordHash));
            FullName = fullName ?? throw new ArgumentNullException(nameof(fullName));
            PreferredCurrency = preferredCurrency ?? new PreferredCurrency("COP");
            TimezoneId = timezoneId ?? new TimezoneId("America/Bogota");
            IsActive = true;
            CreatedAt = DateTimeOffset.UtcNow;
        }

        public void UpdateProfile(FullName fullName, PreferredCurrency currency, TimezoneId timezone)
        {
            FullName = fullName ?? throw new ArgumentNullException(nameof(fullName));
            PreferredCurrency = currency ?? throw new ArgumentNullException(nameof(currency));
            TimezoneId = timezone ?? throw new ArgumentNullException(nameof(timezone));
        }

        public void ChangePassword(PasswordHash newPasswordHash)
        {
            PasswordHash = newPasswordHash ?? throw new ArgumentNullException(nameof(newPasswordHash));
        }

        public void Deactivate() => IsActive = false;
        public void Activate() => IsActive = true;
    }
}