using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using Application.Contracts.Repositories.Common;
using Application.Contracts.Services.DebtsAndGoals;
using Domain.Entities.DebtsAndGoals;

namespace Application.Services.DebtsAndGoals
{
    public class DebtTypeService : IDebtTypeService
    {
        private readonly IUnitOfWork _unitOfWork;

        public DebtTypeService(IUnitOfWork unitOfWork)
        {
            _unitOfWork = unitOfWork;
        }

        public async Task<IReadOnlyList<DebtType>> GetAllAsync()
        {
            return await _unitOfWork.DebtTypes.GetAllAsync();
        }

        public async Task<DebtType?> GetByIdAsync(Guid id)
        {
            return await _unitOfWork.DebtTypes.GetByIdAsync(id);
        }

        public async Task<DebtType?> GetByCodeAsync(string code)
        {
            return await _unitOfWork.DebtTypes.GetByCodeAsync(code);
        }
    }
}