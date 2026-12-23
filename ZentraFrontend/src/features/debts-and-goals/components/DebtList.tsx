import type { CSSProperties } from 'react'
import { formatCop } from '@/shared/ui'
import { DEBT_TYPE_LABEL, resolveStatus, shortDate, statusPill } from '../lib'
import type { DebtSummary } from '../types'

export interface DebtListProps { debts: DebtSummary[]; onSelect?: (id: string) => void; style?: CSSProperties }

/** Amortized debts (FREE_INVESTMENT / PERSONAL_LOAN). */
export function DebtList({ debts, onSelect, style }: DebtListProps) {
  if (!debts.length) return null
  return (
    <ul className="s1 divide overflow-hidden in" style={style}>
      {debts.map((d) => {
        const st = resolveStatus(d.nextDueDate, d.isSettled)
        const pill = statusPill(st, d.nextDueDate)
        const total = d.totalInstallments ?? 0
        const over = st === 'OVERDUE'
        return (
          <li key={d.id}>
            <button type="button" onClick={() => onSelect?.(d.id)} className="press block w-full px-4 py-4 text-left">
              <div className="flex justify-between gap-2"><div className="min-w-0"><span className="mono text-[11px] text-muted">{DEBT_TYPE_LABEL[d.debtTypeCode]}</span><p className="truncate text-[15px] font-medium">{d.creditorName}</p></div><span className={`pill ${pill.cls}`}><i />{pill.label}</span></div>
              <div className="mt-3 flex justify-between text-[12px] text-muted">
                <span>Cuota <span className="num text-text">{d.paidInstallmentsCount}/{total || '—'}</span>{d.nextInstallmentAmount != null && <> · {formatCop(d.nextInstallmentAmount)}</>}</span>
                {d.nextDueDate && <span className={over ? 'text-danger' : undefined}>{over ? 'venció' : 'vence'} {shortDate(d.nextDueDate)}</span>}
              </div>
              <div className="track mt-2"><b style={{ transform: `scaleX(${total ? d.paidInstallmentsCount / total : 0})`, background: over ? 'var(--danger)' : 'var(--accent)' }} /></div>
            </button>
          </li>
        )
      })}
    </ul>
  )
}
