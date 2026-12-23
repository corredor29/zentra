import { useCallback, useEffect, useState } from 'react'
import { invalidate, useInvalidation } from '@/shared/api/invalidation'
import type { AsyncState } from '@/shared/ui'
import { budgetsApi } from '../api/budgetsApi'
import type { MonthlyPeriodDashboardResponse, ReassignInput } from '../types'

export function useDashboard() {
  const [state, setState] = useState<AsyncState>('loading')
  const [data, setData] = useState<MonthlyPeriodDashboardResponse>()

  const load = useCallback((silent = false) => {
    if (!silent) setState('loading')
    return budgetsApi.getDashboard()
      .then((d) => { setData(d); setState(d.categoryBudgets?.length ? 'ready' : 'empty') })
      .catch(() => { if (!silent) setState('error') })
  }, [])

  useEffect(() => { void load() }, [load])
  useInvalidation(['dashboard', 'budgets'], () => { void load(true) })

  /** Throws on failure (e.g. "Fondos insuficientes…"); refetches on success. */
  const reassign = useCallback(async (input: ReassignInput) => {
    await budgetsApi.reassign(input)
    invalidate('dashboard')
  }, [])

  return { state, data, reload: () => load(), reassign }
}
