import { useCallback, useEffect, useState } from 'react'
import { budgetsApi } from '@/features/budgets/api/budgetsApi'
import { invalidate, useInvalidation } from '@/shared/api/invalidation'
import type { AsyncState } from '@/shared/ui'
import { transactionsApi } from '../api/transactionsApi'
import type { PendingMobileNotificationResponse, ReconcileMobileNotificationRequest, Tx } from '../types'

export function useTransactions() {
  const [state, setState] = useState<AsyncState>('loading')
  const [txs, setTxs] = useState<Tx[]>([])
  const [pending, setPending] = useState<PendingMobileNotificationResponse[]>([])
  const [periodId, setPeriodId] = useState<string>()

  const load = useCallback(async (silent = false) => {
    if (!silent) setState('loading')
    try {
      const period = await budgetsApi.getCurrentPeriod()
      setPeriodId(period.id)
      const [t, p] = await Promise.all([transactionsApi.list(period.id), transactionsApi.pending()])
      setTxs(t); setPending(p); setState(t.length || p.length ? 'ready' : 'empty')
    } catch {
      if (!silent) setState('error')
    }
  }, [])

  useEffect(() => { void load() }, [load])
  useInvalidation(['transactions', 'pending'], () => { void load(true) })

  const reconcile = useCallback(async (req: Omit<ReconcileMobileNotificationRequest, 'monthlyPeriodId'> & { monthlyPeriodId?: string }) => {
    const monthlyPeriodId = req.monthlyPeriodId ?? periodId ?? (await budgetsApi.getCurrentPeriod()).id
    await transactionsApi.reconcile({ ...req, monthlyPeriodId })
    invalidate('transactions', 'dashboard')
  }, [periodId])

  return { state, txs, pending, periodId, reload: () => load(), reconcile }
}

/** Lightweight pending summary for Home banner. */
export function usePendingSummary() {
  const [items, setItems] = useState<PendingMobileNotificationResponse[]>([])
  const load = useCallback(() => transactionsApi.pending().then(setItems).catch(() => undefined), [])
  useEffect(() => { void load() }, [load])
  useInvalidation(['pending', 'transactions'], () => { void load() })
  return { count: items.length, totalAmount: items.reduce((a, p) => a + p.extractedAmount, 0) }
}

export function useAccounts() {
  const [accounts, setAccounts] = useState<Awaited<ReturnType<typeof transactionsApi.accounts>>>([])
  useEffect(() => { void transactionsApi.accounts().then(setAccounts).catch(() => setAccounts([])) }, [])
  return accounts
}
