import { api } from '@/shared/api/http'
import { BUDGET_PATHS } from '@/shared/api/paths'
import { useApi } from '@/shared/api/useApi'
import { EmptyEnvelope, formatCop, useSubmit } from '@/shared/ui'
import type { ReactNode } from 'react'
import { monthLabel } from './MonthSelect'

interface CopySource { year: number; month: number; envelopes: number; totalAssigned: number; incomes: number }
const count = (n: number, one: string, many: string) => (n === 1 ? `1 ${one}` : `${n} ${many}`)

/** A month without envelopes: offers the ones of the last month, or shows `fallback` when there is none. */
export function CopyMonthOffer({ period, onStartOver, fallback }: { period?: { id: string; year: number; month: number }; onStartOver: () => void; fallback: ReactNode }) {
  const { state, data: from } = useApi<CopySource | null>(period && BUDGET_PATHS.copySource(period.id))
  const { saving, error, submit } = useSubmit(async () => { await api.post(BUDGET_PATHS.copy, { monthlyPeriodId: period!.id }) }, 'No pudimos copiar el mes.')
  if (!period || state === 'loading') return null
  if (!from) return fallback
  const name = monthLabel(from, false).toLowerCase()
  return (
    <>
      <EmptyEnvelope
        title={`${monthLabel(period, false)} está en blanco`}
        description={`En ${name} tenías ${count(from.envelopes, 'sobre', 'sobres')} por ${formatCop(from.totalAssigned)}${from.incomes ? ` y ${count(from.incomes, 'ingreso', 'ingresos')}` : ''}. Empieza igual y ajusta lo que cambie.`}
        action={{ label: saving ? 'Copiando…' : `Usar los de ${name}`, onPress: () => void submit() }}
        secondary={{ label: 'Empezar de cero', onPress: onStartOver }}
      />
      {error && <p role="alert" className="mt-3 text-center text-[14px] text-danger">{error}</p>}
    </>
  )
}
