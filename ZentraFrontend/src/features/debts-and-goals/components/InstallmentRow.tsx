import { formatCop } from '@/shared/ui'
import { resolveStatus, shortDate, statusPill } from '../lib'
import type { Installment } from '../types'

export function InstallmentRow({ installment: it, total }: { installment: Installment; total: number }) {
  const st = resolveStatus(it.dueDate, it.isPaid)
  const pill = statusPill(st, it.dueDate)
  return (
    <li className={`flex items-center justify-between gap-3 px-4 py-3 ${it.isPaid ? 'opacity-60' : ''}`}>
      <div className="min-w-0">
        <p className="text-[14px] font-medium">Cuota <span className="num">{it.installmentNumber}/{total || '—'}</span></p>
        <p className="text-[11px] text-muted">{shortDate(it.dueDate)}{' · capital '}<span className="num">{formatCop(it.principalPortion)}</span>{' · interés '}<span className="num">{formatCop(it.interestPortion)}</span></p>
      </div>
      <div className="flex flex-col items-end gap-1">
        <span className="num text-[14px]">{formatCop(it.totalInstallmentAmount)}</span>
        <span className={`pill ${pill.cls}`}><i />{pill.label}</span>
      </div>
    </li>
  )
}
