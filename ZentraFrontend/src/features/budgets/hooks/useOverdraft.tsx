import { useMemo, useState } from 'react'
import { ApiError } from '@/shared/api/http'
import { ReassignBudgetSheet } from '../components/ReassignBudgetSheet'
import { toReassignSources } from '../lib/reassign'
import { useDashboard } from './useDashboard'

interface Overdraft { categoryBudgetId: string; excess: number; retry: () => void }

/**
 * The API rejects expenses that exceed their category (409 BUDGET_OVERDRAFT). `handle` opens the reassign sheet
 * for the missing amount and, once covered, runs `retry`. Returns false for any other error.
 */
export function useOverdraft() {
  const { data, reassign } = useDashboard()
  const [overdraft, setOverdraft] = useState<Overdraft | null>(null)

  const handle = (e: unknown, retry: () => void): boolean => {
    if (!(e instanceof ApiError) || e.code !== 'BUDGET_OVERDRAFT') return false
    const { categoryBudgetId, excess } = e.details as { categoryBudgetId: string; excess: number }
    setOverdraft({ categoryBudgetId, excess, retry })
    return true
  }

  const items = data?.categoryBudgets
  const target = useMemo(() => {
    const category = items?.find((c) => c.categoryBudgetId === overdraft?.categoryBudgetId)
    return category && overdraft ? { id: category.categoryBudgetId, name: category.categoryName, deficit: overdraft.excess } : null
  }, [items, overdraft])
  const sources = useMemo(() => (target ? toReassignSources(items ?? [], target.id) : []), [items, target])

  const sheet = (
    <ReassignBudgetSheet
      open={!!target} target={target} sources={sources}
      onConfirm={async (input) => { await reassign(input); overdraft?.retry() }}
      onClose={() => setOverdraft(null)}
    />
  )
  return { handle, sheet }
}
