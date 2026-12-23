import { Money, cn } from '@/shared/ui'
import type { ActivityItemResponse } from '../types'

export interface BacklogListProps {
  items: ActivityItemResponse[]
  onSchedule?: (activity: ActivityItemResponse) => void
  limit?: number
  className?: string
}

/** v2.2: s1 card with divided rows. */
export function BacklogList({ items, onSchedule, limit, className }: BacklogListProps) {
  const shown = limit ? items.slice(0, limit) : items
  if (items.length === 0) return <div className={cn('s1 px-4 py-6 text-center text-[13px] text-muted', className)}>Arrastra pendientes a tu semana</div>
  return (
    <ul className={cn('s1 divide-y divide-[var(--line)] overflow-hidden', className)}>
      {shown.map((a) => (
        <li key={a.id} className="flex min-h-14 items-center gap-3 px-4 py-3">
          <div className="min-w-0 flex-1">
            <p className="truncate text-[14px] font-medium text-text">{a.title}</p>
            <p className="mt-0.5 text-[12px] text-muted">
              <span className="num">{a.estimatedDurationMinutes} min</span>
              {a.reservedAmount ? <> · <span className="num text-text"><Money value={a.reservedAmount} size="sm" /></span></> : null}
              {a.linkedInstallmentLabel ? <span className="num"> · {a.linkedInstallmentLabel}</span> : null}
            </p>
          </div>
          {onSchedule && (
            <button type="button" onClick={() => onSchedule(a)} className="cta2 press tap h-9 shrink-0 px-4 text-[13px]">Programar</button>
          )}
        </li>
      ))}
    </ul>
  )
}
