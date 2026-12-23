using System;
using System.Threading.Tasks;
using Application.Contracts.Repositories.Common;
using Application.Contracts.Services.Identity;

namespace Application.Services.Identity
{
    public class UserClock : IUserClock
    {
        private const string DefaultTimeZoneId = "America/Bogota";

        private readonly IUnitOfWork _unitOfWork;
        private readonly TimeProvider _timeProvider;

        public UserClock(IUnitOfWork unitOfWork, TimeProvider timeProvider)
        {
            _unitOfWork = unitOfWork;
            _timeProvider = timeProvider;
        }

        public async Task<UserCalendar> GetCalendarAsync(Guid userId)
        {
            var user = await _unitOfWork.Users.GetByIdAsync(userId);

            var timeZone = TimeZoneInfo.TryFindSystemTimeZoneById(user?.TimezoneId.Value ?? DefaultTimeZoneId, out var found)
                ? found
                : TimeZoneInfo.FindSystemTimeZoneById(DefaultTimeZoneId);

            var calendar = new UserCalendar(timeZone, default);
            return calendar with { Today = calendar.DateOf(_timeProvider.GetUtcNow()) };
        }
    }
}
