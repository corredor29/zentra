import { api } from '@/shared/api/http'
import { BUDGET_PATHS, CATALOG_PATHS } from '@/shared/api/paths'
import type { AccountKind, AccountType, CatalogsAccount, CatalogsCategory, CategoryGroup, CreateAccountInput, Institution, Merchant } from '../types'

// TODO(swagger): institutions / category-groups / merchants / account-types shapes are assumed. Normalizers accept camelCase or PascalCase.
type Loose = Record<string, unknown>
const pick = (o: Loose, k: string) => o[k] ?? o[k.charAt(0).toUpperCase() + k.slice(1)]
const s = (o: Loose, ...k: string[]) => { for (const key of k) { const v = pick(o, key); if (v != null) return String(v) } return undefined }
const n = (o: Loose, k: string) => { const v = pick(o, k); return v == null ? undefined : Number(v) }
const arr = (v: unknown): Loose[] => (Array.isArray(v) ? v : Array.isArray((v as Loose)?.items) ? ((v as Loose).items as Loose[]) : [])

export const toKind = (code = ''): AccountKind => {
  const c = code.toUpperCase()
  return c.includes('CREDIT') ? 'CREDIT_CARD' : c.includes('CASH') ? 'CASH' : c.includes('WALLET') ? 'WALLET' : 'DEBIT'
}
const toAccount = (o: Loose): CatalogsAccount => {
  const code = s(o, 'accountTypeCode', 'kind', 'type')
  return { id: s(o, 'id', 'financialAccountId') ?? '', name: s(o, 'name', 'accountName', 'displayName') ?? 'Cuenta', kind: toKind(code), accountTypeCode: code,
    institutionId: s(o, 'institutionId'), institutionName: s(o, 'institutionName'), currentBalance: n(o, 'currentBalance') }
}
const toType = (o: Loose): AccountType => { const code = s(o, 'code', 'accountTypeCode', 'id') ?? ''; return { id: s(o, 'id') ?? '', code, name: s(o, 'name', 'displayName') ?? code, kind: toKind(code) } }
const toInstitution = (o: Loose): Institution => ({ id: s(o, 'id', 'institutionId') ?? '', name: s(o, 'name', 'institutionName') ?? '', androidPackageName: s(o, 'androidPackageName') })
const toCategory = (o: Loose, groupId?: string): CatalogsCategory => ({ id: s(o, 'id', 'categoryId') ?? '', name: s(o, 'name', 'categoryName') ?? '',
  iconName: s(o, 'iconName', 'icon'), colorHex: s(o, 'colorHex', 'color'), groupId: s(o, 'groupId', 'categoryGroupId') ?? groupId })
const toGroup = (o: Loose): CategoryGroup => { const id = s(o, 'id', 'categoryGroupId') ?? ''
  return { id, name: s(o, 'name', 'groupName') ?? '', sortOrder: n(o, 'sortOrder'), categories: arr(pick(o, 'categories')).map((c) => toCategory(c, id)) } }
const toMerchant = (o: Loose): Merchant => ({ id: s(o, 'id', 'merchantId') ?? '', name: s(o, 'name', 'merchantName') ?? '',
  defaultCategoryId: s(o, 'defaultCategoryId'), defaultCategoryName: s(o, 'defaultCategoryName'), institutionId: s(o, 'institutionId'), institutionName: s(o, 'institutionName') })

export const catalogsApi = {
  createAccount: (body: CreateAccountInput) => api.post<unknown>(CATALOG_PATHS.accounts, body),
  updateAccount: (id: string, { initialBalance, ...body }: CreateAccountInput) => api.put<unknown>(CATALOG_PATHS.account(id), { ...body, currentBalance: initialBalance }),
  removeAccount: (id: string) => api.delete<void>(CATALOG_PATHS.account(id)),
  saveCategory: (body: { name: string; categoryGroupId: string; colorHex: string; iconName: string }, id?: string) => (id ? api.put<unknown>(BUDGET_PATHS.category(id), body) : api.post<unknown>(BUDGET_PATHS.categories, body)),
  removeCategory: (id: string) => api.delete<void>(BUDGET_PATHS.category(id)),
  updateMerchant: (id: string, defaultCategoryId?: string) => api.put<unknown>(CATALOG_PATHS.merchant(id), { defaultCategoryId }),
  removeMerchant: (id: string) => api.delete<void>(CATALOG_PATHS.merchant(id)),
  listAccounts: async () => arr(await api.get<unknown>(CATALOG_PATHS.accounts)).map(toAccount),
  listAccountTypes: async () => arr(await api.get<unknown>(CATALOG_PATHS.accountTypes)).map(toType),
  listInstitutions: async () => arr(await api.get<unknown>(CATALOG_PATHS.institutions)).map(toInstitution),
  /** Groups are global and categories belong to the user: two endpoints, joined here. */
  listCategoryGroups: async () => {
    const [groups, categories] = await Promise.all([api.get<unknown>(CATALOG_PATHS.categoryGroups), api.get<unknown>(BUDGET_PATHS.categories)])
    return arr(groups).map(toGroup).map((g) => ({
      ...g, categories: arr(categories).filter((c) => s(c, 'categoryGroupId') === g.id).map((c) => toCategory(c, g.id)),
    }))
  },
  listMerchants: async () => arr(await api.get<unknown>(CATALOG_PATHS.merchants)).map(toMerchant),
}
