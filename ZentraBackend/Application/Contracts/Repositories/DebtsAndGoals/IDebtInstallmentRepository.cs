using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using Application.Contracts.Repositories.Common;
using Domain.Entities.DebtsAndGoals;

namespace Application.Contracts.Repositories.DebtsAndGoals
{
    public interface IDebtInstallmentRepository : IRepository<DebtInstallment>
    {
        Task<IReadOnlyList<DebtInstallment>> GetByDebtIdAsync(Guid debtId);
        Task<IReadOnlyList<DebtInstallment>> GetUnpaidByMonthAsync(Guid userId, int year, int month);
        Task<IReadOnlyList<DebtInstallment>> GetCommittedByMonthAsync(Guid userId, int year, int month);
        Task AddRangeAsync(IEnumerable<DebtInstallment> installments);
    }
}