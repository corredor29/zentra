import { formatCop } from '@/shared/ui'
import { resolveStatus, shortDate, statusPill } from '../lib'
import type { Installment } from '../types'

export function InstallmentRow({ installment: it, total }: { installment: Installment; total: number }) {
  const st = resolveStatus(it.dueDate, it.isPaid)
  const pill = st === 'DUE' ? { cls: 'p-mute', label: 'Por pagar' } : statusPill(st, it.dueDate)
  return (
    <li className={`flex items-center justify-between gap-3 px-4 py-3 `}>
      <div className="min-w-0">
        <p className="text-[15px] font-semibold">Cuota <span className="num">{it.installmentNumber}/{total || '—'}</span></p>
        <p className="meta">{shortDate(it.dueDate)}{' · capital '}<span className="num">{formatCop(it.principalPortion)}</span>{' · interés '}<span className="num">{formatCop(it.interestPortion)}</span></p>
      </div>
      <div className="flex flex-col items-end gap-1">
        <span className="num text-[15px] font-bold">{formatCop(it.totalInstallmentAmount)}</span>
        <span className={`pill ${pill.cls}`}>{pill.label}</span>
      </div>
    </li>
  )
}
