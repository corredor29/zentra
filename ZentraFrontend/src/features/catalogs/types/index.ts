import type { CatalogAccount, CatalogCategory } from '@/features/transactions/types'

export type AccountKind = CatalogAccount['kind']
/** TODO(swagger): all shapes below are assumed. */
export interface AccountType { id: string; code: string; name: string; kind: AccountKind }
export interface Institution { id: string; name: string; androidPackageName?: string }
export interface CatalogsAccount extends CatalogAccount { accountTypeCode?: string; institutionId?: string; institutionName?: string; currentBalance?: number }
export interface CatalogsCategory extends CatalogCategory { colorHex?: string; groupId?: string }
export interface CategoryGroup { id: string; name: string; sortOrder?: number; categories: CatalogsCategory[] }
export interface Merchant { id: string; name: string; defaultCategoryId?: string; defaultCategoryName?: string; institutionId?: string; institutionName?: string }
export interface CatalogsOverview { accounts: CatalogsAccount[]; accountTypes: AccountType[]; institutions: Institution[]; groups: CategoryGroup[]; merchants: Merchant[] }

/** Mirrors CreateFinancialAccountRequest. */
export interface CreateAccountInput { accountTypeId: string; institutionId: string; name: string; initialBalance: number }
