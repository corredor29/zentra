import { LuChevronRight, formatCop } from '@/shared/ui'
import { DEBT_TYPE_LABEL, resolveStatus, shortDate, statusPill } from '../lib'
import type { DebtSummary } from '../types'

export interface DebtListProps { debts: DebtSummary[]; onSelect?: (id: string) => void }

/** Amortized debts (FREE_INVESTMENT / PERSONAL_LOAN). */
export function DebtList({ debts, onSelect }: DebtListProps) {
  if (!debts.length) return null
  return (
    <ul className="grid gap-3 md:grid-cols-2">
      {debts.map((d) => {
        const st = resolveStatus(d.nextDueDate, d.isSettled)
        const pill = statusPill(st, d.nextDueDate)
        const total = d.totalInstallments ?? 0
        const over = st === 'OVERDUE'
        return (
          <li key={d.id}>
            <button type="button" onClick={() => onSelect?.(d.id)} className="press s1 block w-full px-4 py-4 text-left">
              <span className="flex items-start justify-between gap-2">
                <span className="min-w-0"><span className="block truncate text-[17px] font-bold">{d.creditorName}</span><span className="meta block">{DEBT_TYPE_LABEL[d.debtTypeCode]}</span></span>
                <span className={`pill ${pill.cls}`}>{pill.label}</span>
              </span>
              {d.nextInstallmentAmount != null && (
                <span className="mt-3 flex items-center justify-between gap-2">
                  <span><span className="meta block">{d.nextDueDate ? `Próxima cuota, ${over ? 'venció' : 'vence'} el ${shortDate(d.nextDueDate)}` : 'Próxima cuota'}</span><span className="num text-[20px] font-bold tracking-[-.02em]">{formatCop(d.nextInstallmentAmount)}</span></span>
                  <LuChevronRight className="size-4 shrink-0 text-muted" />
                </span>
              )}
              {total > 0 && (
                <>
                  <span className="track mt-3 block"><b style={{ transform: `scaleX(${d.paidInstallmentsCount / total})`, background: over ? 'var(--danger)' : 'var(--accent)' }} /></span>
                  <span className="num meta mt-1.5 block">{d.paidInstallmentsCount} de {total} cuotas pagadas</span>
                </>
              )}
            </button>
          </li>
        )
      })}
    </ul>
  )
}
