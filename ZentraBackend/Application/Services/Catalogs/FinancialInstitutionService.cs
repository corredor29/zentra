using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Application.Contracts.Repositories.Common;
using Application.Contracts.Services.Catalogs;
using Application.DTOs.Catalogs.Responses;
using Domain.Entities.Catalogs;

namespace Application.Services.Catalogs
{
    public class FinancialInstitutionService : IFinancialInstitutionService
    {
        private readonly IUnitOfWork _unitOfWork;

        public FinancialInstitutionService(IUnitOfWork unitOfWork)
        {
            _unitOfWork = unitOfWork;
        }

        public async Task<IReadOnlyList<FinancialInstitutionResponse>> GetAllAsync()
        {
            var institutions = await _unitOfWork.FinancialInstitutions.GetAllAsync();
            return institutions.Select(ToDto).ToList();
        }

        public async Task<FinancialInstitutionResponse?> GetByIdAsync(Guid id)
        {
            var institution = await _unitOfWork.FinancialInstitutions.GetByIdAsync(id);
            return institution is null ? null : ToDto(institution);
        }

        public async Task<FinancialInstitutionResponse?> GetByAndroidPackageNameAsync(string packageName)
        {
            var institution = await _unitOfWork.FinancialInstitutions.GetByAndroidPackageNameAsync(packageName);
            return institution is null ? null : ToDto(institution);
        }

        private static FinancialInstitutionResponse ToDto(FinancialInstitution entity) => new(
            entity.Id,
            entity.Name.Value,
            entity.AndroidPackageName?.Value
        );
    }
}