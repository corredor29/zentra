import type { CreateAccountInput, AccountType, CatalogsAccount, CategoryGroup, Institution, Merchant } from '../types'

// Aligned with transactions mocks (same ids). No global "Varios" category on purpose.
export const mockInstitutions: Institution[] = [{ id: 'inst_nequi', name: 'Nequi' }, { id: 'inst_bancolombia', name: 'Bancolombia' }]
export const mockAccountTypes: AccountType[] = [
  { id: 'CASH', code: 'CASH', name: 'Efectivo', kind: 'CASH' }, { id: 'DEBIT', code: 'DEBIT', name: 'Débito', kind: 'DEBIT' },
  { id: 'CREDIT_CARD', code: 'CREDIT_CARD', name: 'Crédito', kind: 'CREDIT_CARD' }, { id: 'WALLET', code: 'WALLET', name: 'Billetera', kind: 'WALLET' },
]
export const mockCatalogAccounts: CatalogsAccount[] = [
  { id: 'acc_nequi', name: 'Nequi', kind: 'WALLET', accountTypeCode: 'WALLET', institutionId: 'inst_nequi', institutionName: 'Nequi' },
  { id: 'acc_bancolombia', name: 'Bancolombia Ahorros', kind: 'DEBIT', accountTypeCode: 'DEBIT', institutionId: 'inst_bancolombia', institutionName: 'Bancolombia' },
  { id: 'acc_visa', name: 'Tarjeta Visa', kind: 'CREDIT_CARD', accountTypeCode: 'CREDIT_CARD', institutionId: 'inst_bancolombia', institutionName: 'Bancolombia' },
  { id: 'acc_cash', name: 'Efectivo', kind: 'CASH', accountTypeCode: 'CASH' },
]
export const mockCategoryGroups: CategoryGroup[] = [
  { id: 'grp_daily', name: 'Gastos del día', sortOrder: 1, categories: [
    { id: 'cat_market', name: 'Mercado', iconName: 'cart', groupId: 'grp_daily' },
    { id: 'cat_transport', name: 'Transporte', iconName: 'bus', groupId: 'grp_daily' },
    { id: 'cat_restaurants', name: 'Restaurantes', iconName: 'utensils', groupId: 'grp_daily' },
  ] },
  { id: 'grp_home', name: 'Hogar', sortOrder: 2, categories: [
    { id: 'cat_utilities', name: 'Servicios', iconName: 'bulb', groupId: 'grp_home' },
    { id: 'cat_health', name: 'Salud', iconName: 'health', groupId: 'grp_home' },
  ] },
  { id: 'grp_obligations', name: 'Obligaciones', sortOrder: 3, categories: [] },
]
export const mockMerchants: Merchant[] = [
  { id: 'mer_exito', name: 'Éxito', defaultCategoryId: 'cat_market', defaultCategoryName: 'Mercado' },
  { id: 'mer_metro', name: 'Metro de Medellín', defaultCategoryId: 'cat_transport', defaultCategoryName: 'Transporte' },
  { id: 'mer_crepes', name: 'Crepes & Waffles', defaultCategoryId: 'cat_restaurants', defaultCategoryName: 'Restaurantes', institutionId: 'inst_bancolombia', institutionName: 'Bancolombia' },
  { id: 'mer_epm', name: 'EPM', defaultCategoryId: 'cat_utilities', defaultCategoryName: 'Servicios', institutionId: 'inst_nequi', institutionName: 'Nequi' },
]

const wait = <T,>(v: T) => new Promise<T>((r) => setTimeout(() => r(structuredClone(v)), 200))
export const mockCatalogsApi = {
  createAccount: async (_input: CreateAccountInput): Promise<unknown> => undefined,
  listAccounts: () => wait(mockCatalogAccounts), listAccountTypes: () => wait(mockAccountTypes),
  listInstitutions: () => wait(mockInstitutions), listCategoryGroups: () => wait(mockCategoryGroups), listMerchants: () => wait(mockMerchants),
}
