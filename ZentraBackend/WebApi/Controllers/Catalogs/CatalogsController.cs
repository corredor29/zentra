using System;
using System.Linq;
using System.Threading.Tasks;
using Application.Contracts.Services.Catalogs;
using Application.Contracts.Services.Transactions;
using Application.DTOs.Catalogs.Requests;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using WebApi.Mappings;

namespace WebApi.Controllers.Catalogs
{
    [Authorize]
    [Route("api/catalogs")]
    public class CatalogsController : BaseApiController
    {
        private readonly IAccountTypeService _accountTypeService;
        private readonly IFinancialInstitutionService _institutionService;
        private readonly ICategoryGroupService _categoryGroupService;
        private readonly IFinancialAccountService _financialAccountService;
        private readonly IMerchantService _merchantService;
        private readonly INotificationParserRuleService _parserRuleService;

        public CatalogsController(
            IAccountTypeService accountTypeService,
            IFinancialInstitutionService institutionService,
            ICategoryGroupService categoryGroupService,
            IFinancialAccountService financialAccountService,
            IMerchantService merchantService,
            INotificationParserRuleService parserRuleService)
        {
            _accountTypeService = accountTypeService;
            _institutionService = institutionService;
            _categoryGroupService = categoryGroupService;
            _financialAccountService = financialAccountService;
            _merchantService = merchantService;
            _parserRuleService = parserRuleService;
        }

        // Account Types
        [HttpGet("account-types")]
        public async Task<IActionResult> GetAccountTypes()
            => Ok(await _accountTypeService.GetAllAsync());

        [HttpGet("account-types/{id:guid}")]
        public async Task<IActionResult> GetAccountTypeById(Guid id)
        {
            var res = await _accountTypeService.GetByIdAsync(id);
            return res is null ? NotFound() : Ok(res);
        }

        [HttpGet("account-types/by-code/{code}")]
        public async Task<IActionResult> GetAccountTypeByCode(string code)
        {
            var res = await _accountTypeService.GetByCodeAsync(code);
            return res is null ? NotFound() : Ok(res);
        }

        // Financial Institutions
        [HttpGet("institutions")]
        public async Task<IActionResult> GetInstitutions()
            => Ok(await _institutionService.GetAllAsync());

        [HttpGet("institutions/{id:guid}")]
        public async Task<IActionResult> GetInstitutionById(Guid id)
        {
            var res = await _institutionService.GetByIdAsync(id);
            return res is null ? NotFound() : Ok(res);
        }

        [HttpGet("institutions/by-package/{packageName}")]
        public async Task<IActionResult> GetInstitutionByPackage(string packageName)
        {
            var res = await _institutionService.GetByAndroidPackageNameAsync(packageName);
            return res is null ? NotFound() : Ok(res);
        }

        [HttpGet("institutions/{id:guid}/parser-rules")]
        public async Task<IActionResult> GetParserRules(Guid id)
        {
            var rules = await _parserRuleService.GetActiveByInstitutionIdAsync(id);
            return Ok(rules.Select(r => r.ToResponse()));
        }

        // Category Groups
        [HttpGet("category-groups")]
        public async Task<IActionResult> GetCategoryGroups()
            => Ok(await _categoryGroupService.GetAllAsync());

        [HttpGet("category-groups/cuttable")]
        public async Task<IActionResult> GetCuttableCategoryGroups()
            => Ok(await _categoryGroupService.GetCuttableGroupsAsync());

        [HttpGet("category-groups/{id:guid}")]
        public async Task<IActionResult> GetCategoryGroupById(Guid id)
        {
            var res = await _categoryGroupService.GetByIdAsync(id);
            return res is null ? NotFound() : Ok(res);
        }

        // Financial Accounts
        [HttpGet("accounts")]
        public async Task<IActionResult> GetMyAccounts()
            => Ok(await _financialAccountService.GetActiveByUserIdAsync(GetCurrentUserId()));

        [HttpGet("accounts/{accountId:guid}")]
        public async Task<IActionResult> GetAccountById(Guid accountId)
        {
            var res = await _financialAccountService.GetByIdAsync(GetCurrentUserId(), accountId);
            return res is null ? NotFound() : Ok(res);
        }

        [HttpPost("accounts")]
        public async Task<IActionResult> CreateAccount([FromBody] CreateFinancialAccountRequest request)
        {
            var created = await _financialAccountService.CreateAsync(GetCurrentUserId(), request);
            return Ok(created);
        }

        [HttpDelete("accounts/{accountId:guid}")]
        public async Task<IActionResult> DeactivateAccount(Guid accountId)
        {
            await _financialAccountService.DeactivateAsync(GetCurrentUserId(), accountId);
            return NoContent();
        }

        // Merchants
        [HttpGet("merchants")]
        public async Task<IActionResult> GetMyMerchants()
            => Ok(await _merchantService.GetByUserIdAsync(GetCurrentUserId()));

        [HttpGet("merchants/{merchantId:guid}")]
        public async Task<IActionResult> GetMerchantById(Guid merchantId)
        {
            var res = await _merchantService.GetByIdAsync(GetCurrentUserId(), merchantId);
            return res is null ? NotFound() : Ok(res);
        }

        [HttpPost("merchants")]
        public async Task<IActionResult> CreateOrGetMerchant([FromBody] CreateMerchantRequest request)
        {
            var (merchant, _) = await _merchantService.GetOrCreateByNameAsync(GetCurrentUserId(), request);
            return Ok(merchant);
        }

        [HttpPatch("merchants/{merchantId:guid}/default-category/{categoryId:guid}")]
        public async Task<IActionResult> AssignMerchantDefaultCategory(Guid merchantId, Guid categoryId)
        {
            await _merchantService.AssignDefaultCategoryAsync(GetCurrentUserId(), merchantId, categoryId);
            return NoContent();
        }
    }
}
