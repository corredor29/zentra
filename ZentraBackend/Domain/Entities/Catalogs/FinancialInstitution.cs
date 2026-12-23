using System;
using Domain.Common;
using Domain.ValueObjects.Catalogs.FinancialInstitution;

namespace Domain.Entities.Catalogs
{
    public class FinancialInstitution : BaseEntity
    {
        public InstitutionName Name { get; private set; } = null!;
        public AndroidPackageName? AndroidPackageName { get; private set; }

        private FinancialInstitution() { }

        public FinancialInstitution(InstitutionName name, AndroidPackageName? androidPackageName = null)
        {
            Name = name ?? throw new ArgumentNullException(nameof(name));
            AndroidPackageName = androidPackageName;
        }

        public void UpdateAndroidPackage(AndroidPackageName? packageName)
        {
            AndroidPackageName = packageName;
        }
    }
}