using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using Application.DTOs.DebtsAndGoals.Responses;

namespace Application.Contracts.Services.DebtsAndGoals
{
    public interface IDebtInstallmentService
    {
        Task<IReadOnlyList<DebtInstallmentResponse>> GetByDebtIdAsync(Guid userId, Guid debtId);
        Task<IReadOnlyList<DebtInstallmentResponse>> GetUnpaidByMonthAsync(Guid userId, int year, int month);
        Task<DebtInstallmentResponse?> MarkAsPaidAsync(Guid userId, Guid installmentId);
    }
}