using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Application.Contracts.Repositories.Common;
using Application.Contracts.Services.DebtsAndGoals;
using Application.DTOs.DebtsAndGoals.Requests;
using Application.DTOs.DebtsAndGoals.Responses;
using Domain.Entities.DebtsAndGoals;
using Domain.ValueObjects.DebtsAndGoals.Debt;
using Domain.ValueObjects.DebtsAndGoals.DebtInstallment;

namespace Application.Services.DebtsAndGoals
{
    public class DebtService : IDebtService
    {
        private readonly IUnitOfWork _unitOfWork;
        private readonly ICreditCardProfileService _creditCardProfileService;

        public DebtService(
            IUnitOfWork unitOfWork,
            ICreditCardProfileService creditCardProfileService)
        {
            _unitOfWork = unitOfWork;
            _creditCardProfileService = creditCardProfileService;
        }

        public async Task<IReadOnlyList<DebtSummaryResponse>> GetActiveByUserIdAsync(Guid userId)
        {
            var debts = await _unitOfWork.Debts.GetActiveByUserIdAsync(userId);
            var results = new List<DebtSummaryResponse>(debts.Count);

            foreach (var debt in debts)
            {
                results.Add(await BuildSummaryDtoAsync(debt));
            }

            return results;
        }

        public async Task<DebtSummaryResponse?> GetByIdAsync(Guid userId, Guid debtId)
        {
            var debt = await _unitOfWork.Debts.GetByIdAsync(debtId);
            if (debt is null || debt.UserId != userId)
                return null;

            return await BuildSummaryDtoAsync(debt);
        }

        public Task<DebtSummaryResponse> CreateWithScheduleAsync(Guid userId, CreateDebtRequest request)
            => _unitOfWork.ExecuteInTransactionAsync(() => CreateWithScheduleCoreAsync(userId, request));

        private async Task<DebtSummaryResponse> CreateWithScheduleCoreAsync(Guid userId, CreateDebtRequest request)
        {
            if (request.TotalInstallments < 1)
                throw new ArgumentException("El número total de cuotas debe ser al menos 1.");

            var debtType = await _unitOfWork.DebtTypes.GetByIdAsync(request.DebtTypeId)
                ?? throw new InvalidOperationException("El tipo de deuda especificado no existe.");

            var debt = new Debt(
                userId,
                debtType.Id,
                new CreditorName(request.CreditorName),
                new PrincipalAmount(request.PrincipalAmount),
                new InterestRateMonthly(request.InterestRateMonthly)
            );

            await _unitOfWork.Debts.AddAsync(debt);

            var installments = GenerateAmortizationSchedule(
                debt.Id,
                request.PrincipalAmount,
                request.InterestRateMonthly,
                request.TotalInstallments,
                request.FirstInstallmentDueDate
            );

            await _unitOfWork.DebtInstallments.AddRangeAsync(installments);
            await _unitOfWork.SaveChangesAsync();

            if (request.CreditCardProfile is not null)
            {
                await _creditCardProfileService.CreateOrUpdateAsync(userId, debt.Id, request.CreditCardProfile);
            }

            var created = await _unitOfWork.Debts.GetByIdAsync(debt.Id);
            return await BuildSummaryDtoAsync(created ?? debt);
        }

        public async Task MarkAsSettledAsync(Guid userId, Guid debtId)
        {
            var debt = await _unitOfWork.Debts.GetByIdAsync(debtId);
            if (debt is null || debt.UserId != userId)
                return;

            debt.MarkAsSettled();
            _unitOfWork.Debts.Update(debt);
            await _unitOfWork.SaveChangesAsync();
        }

        private static List<DebtInstallment> GenerateAmortizationSchedule(
            Guid debtId,
            decimal principal,
            decimal monthlyRatePercent,
            int totalMonths,
            DateOnly firstDueDate)
        {
            var list = new List<DebtInstallment>(totalMonths);
            decimal rate = monthlyRatePercent / 100m;
            decimal remainingPrincipal = principal;

            decimal fixedPayment = rate == 0m
                ? Math.Round(principal / totalMonths, 2, MidpointRounding.ToEven)
                : Math.Round(
                    principal * (rate * (decimal)Math.Pow((double)(1 + rate), totalMonths)) /
                    ((decimal)Math.Pow((double)(1 + rate), totalMonths) - 1),
                    2,
                    MidpointRounding.ToEven);

            for (int i = 1; i <= totalMonths; i++)
            {
                decimal interestPortion = Math.Round(remainingPrincipal * rate, 2, MidpointRounding.ToEven);
                decimal principalPortion = (i == totalMonths)
                    ? remainingPrincipal
                    : Math.Max(0m, fixedPayment - interestPortion);

                remainingPrincipal = Math.Max(0m, remainingPrincipal - principalPortion);

                var dueDate = firstDueDate.AddMonths(i - 1);

                list.Add(new DebtInstallment(
                    debtId,
                    new InstallmentNumber(i),
                    dueDate,
                    new PrincipalPortion(principalPortion),
                    new InterestPortion(interestPortion)
                ));
            }

            return list;
        }

        private async Task<DebtSummaryResponse> BuildSummaryDtoAsync(Debt debt)
        {
            var debtType = debt.DebtType ?? await _unitOfWork.DebtTypes.GetByIdAsync(debt.DebtTypeId);
            var installments = await _unitOfWork.DebtInstallments.GetByDebtIdAsync(debt.Id);

            var installmentDtos = installments
                .OrderBy(i => i.InstallmentNumber.Value)
                .Select(i => new DebtInstallmentResponse(
                    i.Id,
                    i.InstallmentNumber.Value,
                    i.DueDate,
                    i.PrincipalPortion.Value,
                    i.InterestPortion.Value,
                    i.TotalInstallmentAmount,
                    i.IsPaid
                ))
                .ToList();

            var remainingBalance = installments
                .Where(i => !i.IsPaid)
                .Sum(i => i.PrincipalPortion.Value);

            var paidCount = installments.Count(i => i.IsPaid);

            return new DebtSummaryResponse(
                debt.Id,
                debt.CreditorName.Value,
                debtType?.Code.Value ?? string.Empty,
                debt.PrincipalAmount.Value,
                remainingBalance,
                debt.InterestRateMonthly.Value,
                installments.Count,
                paidCount,
                debt.IsSettled,
                installmentDtos
            );
        }
    }
}