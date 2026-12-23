using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using Application.Contracts.Repositories.Common;
using Application.Contracts.Services.Budgets;
using Application.DTOs.Budgets.Requests;
using Domain.Entities.Budgets;
using Domain.ValueObjects.Budgets.PeriodIncomeSource;

namespace Application.Services.Budgets
{
    public class PeriodIncomeSourceService : IPeriodIncomeSourceService
    {
        private readonly IUnitOfWork _unitOfWork;

        public PeriodIncomeSourceService(IUnitOfWork unitOfWork)
        {
            _unitOfWork = unitOfWork;
        }

        public async Task<IReadOnlyList<PeriodIncomeSource>> GetByMonthlyPeriodIdAsync(Guid userId, Guid monthlyPeriodId)
        {
            var period = await _unitOfWork.MonthlyPeriods.GetByIdAsync(monthlyPeriodId);
            if (period is null || period.UserId != userId)
                return Array.Empty<PeriodIncomeSource>();

            return await _unitOfWork.PeriodIncomeSources.GetByMonthlyPeriodIdAsync(monthlyPeriodId);
        }

        public async Task<PeriodIncomeSource> AddAsync(Guid userId, AddPeriodIncomeSourceRequest request)
        {
            var period = await _unitOfWork.MonthlyPeriods.GetByIdAsync(request.MonthlyPeriodId);
            if (period is null || period.UserId != userId)
                throw new InvalidOperationException("El periodo mensual no existe o no pertenece al usuario.");

            period.EnsureOpen();

            var account = await _unitOfWork.FinancialAccounts.GetByIdAsync(request.TargetAccountId);
            if (account is null || account.UserId != userId)
                throw new InvalidOperationException("La cuenta destino no existe o no pertenece al usuario.");

            var incomeSource = new PeriodIncomeSource(
                period.Id,
                account.Id,
                new IncomeSourceName(request.SourceName),
                new ExpectedIncomeAmount(request.ExpectedAmount),
                new ExpectedDay(request.ExpectedDay)
            );

            await _unitOfWork.PeriodIncomeSources.AddAsync(incomeSource);
            await _unitOfWork.SaveChangesAsync();

            return incomeSource;
        }

        public async Task ConfirmIncomeAsync(Guid userId, Guid incomeSourceId)
        {
            var source = await _unitOfWork.PeriodIncomeSources.GetByIdAsync(incomeSourceId);
            if (source is null) return;

            var period = await _unitOfWork.MonthlyPeriods.GetByIdAsync(source.MonthlyPeriodId);
            if (period is null || period.UserId != userId)
                return;

            period.EnsureOpen();
            source.MarkAsConfirmed();
            _unitOfWork.PeriodIncomeSources.Update(source);
            await _unitOfWork.SaveChangesAsync();
        }
    }
}