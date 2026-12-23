import { api } from './http'
import { CATALOG_PATHS } from './paths'

interface AccountDto { id: string; accountTypeCode: string }

/** Account to use when the form has no picker: first non-credit one, or a new cash account for brand-new users. */
export async function ensureDefaultAccountId(): Promise<string> {
  const accounts = await api.get<AccountDto[]>(CATALOG_PATHS.accounts)
  const existing = accounts.find((a) => a.accountTypeCode !== 'CREDIT_CARD') ?? accounts[0]
  if (existing) return existing.id

  const [types, institutions] = await Promise.all([
    api.get<{ id: string; code: string }[]>(CATALOG_PATHS.accountTypes),
    api.get<{ id: string; name: string }[]>(CATALOG_PATHS.institutions),
  ])
  const type = types.find((t) => t.code === 'CASH')
  const institution = institutions.find((i) => /efectivo/i.test(i.name)) ?? institutions[0]
  if (!type || !institution) throw new Error('Necesitas una cuenta para registrar movimientos.')

  const created = await api.post<AccountDto>(CATALOG_PATHS.accounts, {
    accountTypeId: type.id, institutionId: institution.id, name: 'Efectivo', initialBalance: 0,
  })
  return created.id
}
