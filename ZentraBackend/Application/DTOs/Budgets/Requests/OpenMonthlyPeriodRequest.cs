namespace Application.DTOs.Budgets.Requests
{
    public record OpenMonthlyPeriodRequest(
        int Year,
        int Month,
        int DailyMaxWorkMinutes = 480
    );
}