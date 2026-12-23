import { useCallback, useEffect, useState } from 'react'
import { invalidate, useInvalidation } from '@/shared/api/invalidation'
import type { AsyncState } from '@/shared/ui'
import { productivityApi } from '../api/productivityApi'
import type { CreateActivityInput, WeeklyPlannerBoardResponse } from '../types'

export function useWeekBoard() {
  const [state, setState] = useState<AsyncState>('loading')
  const [board, setBoard] = useState<WeeklyPlannerBoardResponse>()

  const load = useCallback((silent = false) => {
    if (!silent) setState('loading')
    return productivityApi.board().then((b) => { setBoard(b); setState('ready') }).catch(() => { if (!silent) setState('error') })
  }, [])
  useEffect(() => { void load() }, [load])
  useInvalidation(['week'], () => { void load(true) })

  /** Without a payment account the API completes the activity but records no expense. */
  const complete = useCallback(async (activityId: string, financialAccountIdForPayment?: string) => {
    await productivityApi.complete({ activityId, financialAccountIdForPayment })
    invalidate('week', 'dashboard', 'transactions')
  }, [])

  const schedule = useCallback(async (activityId: string, date: string) => {
    const index = board?.days.findIndex((d) => d.date === date) ?? -1
    if (!board || index < 0) return
    const day = board.days[index]
    // API contract: Monday = 1 … Sunday = 7 (board days are Mon→Sun). Append at end of the day.
    const dayOfWeek = day.dayOfWeek >= 1 && day.dayOfWeek <= 7 ? day.dayOfWeek : index + 1
    await productivityApi.schedule({ activityId, weekMondayDate: board.weekMondayDate, dayOfWeek, listSortOrder: day.activities.length + 1 })
    invalidate('week', 'dashboard')
  }, [board])

  const create = useCallback(async (input: CreateActivityInput) => {
    await productivityApi.create(input)
    invalidate('week', 'dashboard')
  }, [])

  const remove = useCallback(async (activityId: string) => {
    await productivityApi.remove(activityId)
    invalidate('week', 'dashboard')
  }, [])

  const moveToBacklog = useCallback(async (activityId: string) => {
    await productivityApi.moveToBacklog(activityId)
    invalidate('week', 'dashboard')
  }, [])

  return { state, board, reload: () => load(), complete, schedule, create, remove, moveToBacklog }
}
