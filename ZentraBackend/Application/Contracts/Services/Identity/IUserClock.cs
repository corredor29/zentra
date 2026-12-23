using System;
using System.Threading.Tasks;

namespace Application.Contracts.Services.Identity
{
    public interface IUserClock
    {
        Task<UserCalendar> GetCalendarAsync(Guid userId);
    }

    // El día, la semana y el mes financieros los define la zona horaria del usuario, no la del servidor.
    public record UserCalendar(TimeZoneInfo TimeZone, DateOnly Today)
    {
        public DateOnly CurrentWeekMonday => Today.AddDays(-(((int)Today.DayOfWeek + 6) % 7));

        public bool IsCurrentMonth(int year, int month) => Today.Year == year && Today.Month == month;

        public DateOnly DateOf(DateTimeOffset instant)
            => DateOnly.FromDateTime(TimeZoneInfo.ConvertTime(instant, TimeZone).DateTime);
    }
}
