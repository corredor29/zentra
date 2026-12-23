import { useCallback, useEffect, useState } from 'react'
import type { AsyncState } from '@/shared/ui'
import { catalogsApi } from '../api/catalogsApi'
import type { CatalogsOverview } from '../types'

const safe = <T,>(p: Promise<T[]>) => p.catch(() => [] as T[])

/** Accounts + category groups are required; types/institutions/merchants degrade to empty on failure. */
export function useCatalogs() {
  const [state, setState] = useState<AsyncState>('loading')
  const [data, setData] = useState<CatalogsOverview>()
  const load = useCallback(async () => {
    setState('loading')
    try {
      const [accounts, accountTypes, institutions, groups, merchants] = await Promise.all([
        catalogsApi.listAccounts(), safe(catalogsApi.listAccountTypes()), safe(catalogsApi.listInstitutions()), catalogsApi.listCategoryGroups(), safe(catalogsApi.listMerchants()),
      ])
      const instName = (id?: string) => institutions.find((i) => i.id === id)?.name
      const catName = (id?: string) => groups.flatMap((g) => g.categories).find((c) => c.id === id)?.name
      setData({
        accountTypes, institutions, groups,
        accounts: accounts.map((a) => ({ ...a, institutionName: a.institutionName ?? instName(a.institutionId) })),
        merchants: merchants.map((m) => ({ ...m, institutionName: m.institutionName ?? instName(m.institutionId), defaultCategoryName: m.defaultCategoryName ?? catName(m.defaultCategoryId) })),
      })
      setState('ready')
    } catch { setState('error') }
  }, [])
  useEffect(() => { void load() }, [load])
  return { state, data, reload: load }
}
