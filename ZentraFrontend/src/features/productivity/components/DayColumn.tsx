import { cn } from '@/shared/ui'
import { formatDuration } from '../lib/time'
import type { ActivityItemResponse, DayColumnPlannerResponse } from '../types'
import { ActivityCard } from './ActivityCard'
import { OverloadBadge } from './OverloadBadge'

export interface DayColumnProps {
  day: DayColumnPlannerResponse
  isToday?: boolean
  onComplete?: (activity: ActivityItemResponse) => void
  className?: string
}

/** v2.2 day column (mock week-board.html): title + pill, meta, track, s2 cards. */
export function DayColumn({ day, isToday, onComplete, className }: DayColumnProps) {
  const { totalPlannedMinutes: min, maxAllowedMinutes: max, isOverloaded } = day
  const ratio = max > 0 ? min / max : 0
  const bar = isOverloaded ? 'var(--danger)' : ratio >= 0.85 ? 'var(--warn)' : 'var(--accent)'
  return (
    <section aria-label={day.dayName} className={cn('s1 w-[260px] shrink-0 p-3', isToday && 'edge', className)}>
      <div className="flex items-center justify-between gap-2 px-1">
        <p className="text-[15px] font-medium text-text">{day.dayName} <span className="num text-muted">{new Date(`${day.date}T12:00:00`).getDate()}</span></p>
        <OverloadBadge minutes={min} max={max} isOverloaded={isOverloaded} />
      </div>
      <p className="num mt-1 px-1 text-[12px] text-muted">{formatDuration(min)} · {min} de {max} min</p>
      <div className="track mx-1 mt-2" role="progressbar" aria-valuemin={0} aria-valuemax={max} aria-valuenow={min}>
        <b style={{ transform: `scaleX(${Math.min(1, ratio)})`, background: bar }} />
      </div>
      {day.activities.length === 0 ? (
        <p className="mt-3 px-1 text-[13px] text-muted">Libre</p>
      ) : (
        <ul className="mt-3 space-y-2">
          {day.activities.map((a) => <li key={a.id}><ActivityCard activity={a} onComplete={onComplete} /></li>)}
        </ul>
      )}
    </section>
  )
}
