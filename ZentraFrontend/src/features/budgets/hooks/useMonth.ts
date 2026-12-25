import { useSearchParams } from 'react-router-dom'
import { BUDGET_PATHS } from '@/shared/api/paths'
import { useApi } from '@/shared/api/useApi'
import { currentYearMonth } from '../api/budgetsApi'

export interface MonthOption { id: string; year: number; month: number }

/** The month on screen. It lives in the address, so going back to the list keeps it. */
export function useMonth() {
  const [params, setParams] = useSearchParams()
  const { data: months = [] } = useApi<MonthOption[]>(BUDGET_PATHS.periods)
  const now = currentYearMonth()
  const isNow = (m: MonthOption) => m.year === now.year && m.month === now.month
  const selected = months.find((m) => m.id === params.get('mes')) ?? months.find(isNow)
  const select = (id: string) => { const m = months.find((x) => x.id === id); setParams(m && !isNow(m) ? { mes: id } : {}, { replace: true }) }
  return { months, selected, isCurrent: !selected || isNow(selected), select }
}
