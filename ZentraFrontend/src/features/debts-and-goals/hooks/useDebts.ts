import { useCallback, useEffect, useState } from 'react'
import type { AsyncState } from '@/shared/ui'
import { debtsApi } from '../api/debtsApi'
import type { CreditCardProfile, DebtSummary, DebtsOverview, Installment, SavingsGoal } from '../types'

function useAsync<T>(fn: () => Promise<T>) {
  const [state, setState] = useState<AsyncState>('loading')
  const [data, setData] = useState<T>()
  const load = useCallback(() => { setState('loading'); return fn().then((d) => { setData(d); setState('ready') }).catch(() => setState('error')) }, [fn])
  useEffect(() => { void load() }, [load])
  return { state, data, reload: () => load() }
}

export function useDebtsOverview() {
  const fn = useCallback(async (): Promise<DebtsOverview> => {
    const [debts, goals] = await Promise.all([debtsApi.listDebts(), debtsApi.listGoals()])
    const active = debts.filter((d) => !d.isSettled)
    // Credit limit / cutoff / due day live only in CreditCardProfileResponse → one GET per card.
    const cards = active.filter((d) => d.debtTypeCode === 'CREDIT_CARD')
    const profiles = await Promise.all(cards.map((d) => debtsApi.getCreditCardProfile(d.id).catch(() => null)))
    const cardProfiles = Object.fromEntries(cards.map((d, k) => [d.id, profiles[k]]))
    // debtFreeLabel: payoff API pending (not in Swagger) → left undefined.
    return { debts: active, goals, cardProfiles, totalRemaining: active.reduce((a, d) => a + d.remainingBalance, 0) }
  }, [])
  return useAsync(fn)
}

export function useDebtDetail(id = '') {
  const fn = useCallback(async (): Promise<{ debt: DebtSummary | null; installments: Installment[]; card: CreditCardProfile | null }> => {
    const debt = await debtsApi.getDebt(id)
    if (!debt) return { debt, installments: [], card: null }
    // GET debts/{id} already includes installments[] — no extra call needed.
    const card = debt.debtTypeCode === 'CREDIT_CARD' ? await debtsApi.getCreditCardProfile(id).catch(() => null) : null
    const installments = [...debt.installments].sort((a, b) => a.installmentNumber - b.installmentNumber)
    return { debt, installments, card }
  }, [id])
  return useAsync(fn)
}

export function useGoalDetail(id = '') {
  const fn = useCallback((): Promise<SavingsGoal | null> => debtsApi.getGoal(id), [id])
  return useAsync(fn)
}
