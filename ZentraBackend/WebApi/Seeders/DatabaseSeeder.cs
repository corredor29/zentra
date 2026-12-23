using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Application.Budgets;
using Domain.Entities.Budgets;
using Domain.Entities.Catalogs;
using Domain.Entities.DebtsAndGoals;
using Domain.Entities.Transactions;
using Domain.ValueObjects.Budgets.Category;
using Domain.ValueObjects.Catalogs.AccountType;
using Domain.ValueObjects.Catalogs.CategoryGroup;
using Domain.ValueObjects.Catalogs.FinancialInstitution;
using Domain.ValueObjects.DebtsAndGoals.DebtType;
using Domain.ValueObjects.Transactions.NotificationParserRule;
using Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace WebApi.Seeders
{
    public static class DatabaseSeeder
    {
        public static async Task SeedCatalogsAsync(ZentraDbContext context)
        {
            if (!await context.AccountTypes.AnyAsync())
            {
                var accountTypes = new List<AccountType>
                {
                    new(new AccountTypeCode("SAVINGS_ACCOUNT"), new AccountTypeName("Cuenta de Ahorros"), false),
                    new(new AccountTypeCode("DIGITAL_WALLET"), new AccountTypeName("Billetera Digital"), false),
                    new(new AccountTypeCode("CASH"), new AccountTypeName("Efectivo"), false),
                    new(new AccountTypeCode("CREDIT_CARD"), new AccountTypeName("Tarjeta de Crédito"), true)
                };
                await context.AccountTypes.AddRangeAsync(accountTypes);
            }

            if (!await context.CategoryGroups.AnyAsync())
            {
                var groups = new List<CategoryGroup>
                {
                    new(new CategoryGroupName("Necesidades Fijas"), new SuggestedIncomePercentage(50m), false),
                    new(new CategoryGroupName("Gustos y Estilo de Vida"), new SuggestedIncomePercentage(30m), true),
                    new(new CategoryGroupName("Ahorro y Abono a Deudas"), new SuggestedIncomePercentage(20m), false)
                };
                await context.CategoryGroups.AddRangeAsync(groups);
            }

            if (!await context.DebtTypes.AnyAsync())
            {
                var debtTypes = new List<DebtType>
                {
                    new(new DebtTypeCode("CREDIT_CARD"), new DebtTypeName("Tarjeta de Crédito"), true),
                    new(new DebtTypeCode("FREE_INVESTMENT"), new DebtTypeName("Crédito de Libre Inversión"), true),
                    new(new DebtTypeCode("PERSONAL_LOAN"), new DebtTypeName("Préstamo Personal"), false)
                };
                await context.DebtTypes.AddRangeAsync(debtTypes);
            }

            if (!await context.FinancialInstitutions.AnyAsync())
            {
                var nu = new FinancialInstitution(
                    new InstitutionName("Nu Colombia"),
                    new AndroidPackageName("com.nu.production"));

                var bancolombia = new FinancialInstitution(
                    new InstitutionName("Bancolombia"),
                    new AndroidPackageName("com.todo1.mobile"));

                var nequi = new FinancialInstitution(
                    new InstitutionName("Nequi"),
                    new AndroidPackageName("com.nequi.MobileApp"));

                var daviplata = new FinancialInstitution(
                    new InstitutionName("DaviPlata"),
                    new AndroidPackageName("com.davivienda.daviplataapp"));

                var lulo = new FinancialInstitution(
                    new InstitutionName("Lulo Bank"),
                    new AndroidPackageName("com.lulobank.app"));

                var cash = new FinancialInstitution(
                    new InstitutionName("Efectivo / Caja Menor"),
                    null);

                await context.FinancialInstitutions.AddRangeAsync(nu, bancolombia, nequi, daviplata, lulo, cash);
                await context.SaveChangesAsync();

                var rules = new List<NotificationParserRule>
                {
                    new(
                        nu.Id,
                        new RuleName("Nu Compra Aprobada"),
                        new RegexAmountPattern(@"\$\s?([0-9.,]+)"),
                        new RegexMerchantPattern(@"\ben\s+([A-Za-z0-9\s\.\-&]+)")
                    ),
                    new(
                        bancolombia.Id,
                        new RuleName("Bancolombia Compra / Transferencia"),
                        new RegexAmountPattern(@"\$\s?([0-9.,]+)"),
                        new RegexMerchantPattern(@"\b(?:en|a)\s+([A-Za-z0-9\s\.\-&]+)")
                    ),
                    new(
                        nequi.Id,
                        new RuleName("Nequi Pago / Envío"),
                        new RegexAmountPattern(@"\$\s?([0-9.,]+)"),
                        new RegexMerchantPattern(@"\b(?:en|a)\s+([A-Za-z0-9\s\.\-&]+)")
                    )
                };

                await context.NotificationParserRules.AddRangeAsync(rules);
            }

            await context.SaveChangesAsync();
            await SeedDefaultUserCategoriesAsync(context);
        }

        /// <summary>
        /// Categories are per-user. Seed Spanish defaults for any user that still has an empty catalog.
        /// </summary>
        public static async Task SeedDefaultUserCategoriesAsync(ZentraDbContext context)
        {
            var groups = await context.CategoryGroups.AsNoTracking().ToListAsync();
            if (groups.Count == 0) return;

            var groupByName = groups.ToDictionary(g => g.Name.Value, g => g.Id);
            var userIds = await context.Users.AsNoTracking().Select(u => u.Id).ToListAsync();

            foreach (var userId in userIds)
            {
                if (await context.Categories.AnyAsync(c => c.UserId == userId))
                    continue;

                foreach (var spec in DefaultExpenseCategories.All)
                {
                    if (!groupByName.TryGetValue(spec.GroupName, out var groupId))
                        continue;

                    await context.Categories.AddAsync(new Category(
                        userId,
                        groupId,
                        new CategoryName(spec.Name),
                        new ColorHex(spec.ColorHex),
                        new IconName(spec.IconName)));
                }
            }

            await context.SaveChangesAsync();
        }
    }
}