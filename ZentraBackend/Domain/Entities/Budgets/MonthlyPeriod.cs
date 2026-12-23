using System;
using Domain.Common;
using Domain.Entities.Identity;
using Domain.Exceptions;
using Domain.ValueObjects.Budgets.MonthlyPeriod;

namespace Domain.Entities.Budgets
{
    public class MonthlyPeriod : BaseEntity
    {
        public Guid UserId { get; private set; }
        public PeriodYear Year { get; private set; } = null!;
        public PeriodMonth Month { get; private set; } = null!;
        public DailyMaxWorkMinutes DailyMaxWorkMinutes { get; private set; } = null!;
        public bool IsClosed { get; private set; }
        public DateTimeOffset CreatedAt { get; private set; }

        public User User { get; private set; } = null!;

        private MonthlyPeriod() { }

        public MonthlyPeriod(
            Guid userId,
            PeriodYear year,
            PeriodMonth month,
            DailyMaxWorkMinutes? dailyMaxWorkMinutes = null)
        {
            if (userId == Guid.Empty)
                throw new ArgumentException("UserId cannot be empty.", nameof(userId));

            UserId = userId;
            Year = year ?? throw new ArgumentNullException(nameof(year));
            Month = month ?? throw new ArgumentNullException(nameof(month));
            DailyMaxWorkMinutes = dailyMaxWorkMinutes ?? new DailyMaxWorkMinutes(480);
            IsClosed = false;
            CreatedAt = DateTimeOffset.UtcNow;
        }

        public void UpdateDailyWorkLimit(DailyMaxWorkMinutes newLimit)
        {
            DailyMaxWorkMinutes = newLimit ?? throw new ArgumentNullException(nameof(newLimit));
        }

        public void EnsureOpen()
        {
            if (IsClosed)
                throw new DomainException($"El periodo {Month.Value:00}/{Year.Value} está cerrado y no admite cambios.");
        }

        public void ClosePeriod() => IsClosed = true;
        public void ReopenPeriod() => IsClosed = false;
    }
}