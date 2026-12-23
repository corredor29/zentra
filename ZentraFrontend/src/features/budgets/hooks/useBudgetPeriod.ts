import { useCallback, useEffect, useState } from 'react'
import { useInvalidation } from '@/shared/api/invalidation'
import { budgetsApi } from '../api/budgetsApi'
import type { DailySnapshot, IncomeItem, MonthlyPeriod } from '../types'
import { useDashboard } from './useDashboard'

/** Budget screen data: dashboard + period, incomes, snapshots. */
export function useBudgetPeriod() {
  const dashboard = useDashboard()
  const [period, setPeriod] = useState<MonthlyPeriod>()
  const [incomes, setIncomes] = useState<IncomeItem[]>()
  const [snapshots, setSnapshots] = useState<DailySnapshot[]>()
  const [extrasError, setExtrasError] = useState(false)

  const loadExtras = useCallback(() => {
    setExtrasError(false)
    return Promise.all([budgetsApi.getCurrentPeriod(), budgetsApi.getIncomes(), budgetsApi.getSnapshots()])
      .then(([p, i, s]) => { setPeriod(p); setIncomes(i); setSnapshots(s) })
      .catch(() => setExtrasError(true))
  }, [])

  useEffect(() => { void loadExtras() }, [loadExtras])
  useInvalidation(['budgets'], () => { void loadExtras() })

  return { ...dashboard, period, incomes, snapshots, extrasError, reloadExtras: loadExtras }
}
