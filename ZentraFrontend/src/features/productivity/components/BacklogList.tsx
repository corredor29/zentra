import { Money, cn } from '@/shared/ui'
import { formatDuration } from '../lib/time'
import type { ActivityItemResponse } from '../types'

export interface BacklogListProps {
  items: ActivityItemResponse[]
  onSchedule?: (activity: ActivityItemResponse) => void
  limit?: number
  className?: string
}

export function BacklogList({ items, onSchedule, limit, className }: BacklogListProps) {
  const shown = limit ? items.slice(0, limit) : items
  if (items.length === 0) return <div className={cn('s1 px-4 py-6 text-center text-[13px] text-muted', className)}>No tienes pendientes</div>
  return (
    <ul className={cn('s1 divide-y divide-[var(--line)] overflow-hidden', className)}>
      {shown.map((a) => (
        <li key={a.id} className="flex min-h-14 items-center gap-3 px-4 py-3">
          <div className="min-w-0 flex-1">
            <p className="line-clamp-2 text-[15px] font-semibold text-text">{a.title}</p>
            <p className="mt-0.5 meta">
              <span className="num">{formatDuration(a.estimatedDurationMinutes)}</span>
              {a.reservedAmount ? <> · <span className="num text-text"><Money value={a.reservedAmount} size="sm" /></span></> : null}
              {a.linkedInstallmentLabel ? <span className="num"> · {a.linkedInstallmentLabel}</span> : null}
            </p>
          </div>
          {onSchedule && (
            <button type="button" onClick={() => onSchedule(a)} className="cta2 press min-h-11 shrink-0 px-4 text-[14px]">Programar</button>
          )}
        </li>
      ))}
    </ul>
  )
}
