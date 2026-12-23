import { useState } from 'react'
import { cn } from '@/shared/ui'
import { formatDuration } from '../lib/time'
import type { ActivityItemResponse, DayColumnPlannerResponse } from '../types'
import { ActivityCard } from './ActivityCard'
import { OverloadBadge } from './OverloadBadge'

export interface WeekBoardProps {
  days: DayColumnPlannerResponse[]
  today?: string
  onComplete?: (activity: ActivityItemResponse) => void
  onAdd?: () => void
  className?: string
}

const dayNumber = (iso: string) => new Date(`${iso}T12:00:00`).getDate()
const load = (d: DayColumnPlannerResponse) => (d.maxAllowedMinutes > 0 ? Math.min(1, d.totalPlannedMinutes / d.maxAllowedMinutes) : 0)

/** The whole week at a glance, opened on today; below it, the chosen day. */
export function WeekBoard({ days, today, onComplete, onAdd, className }: WeekBoardProps) {
  const [picked, setPicked] = useState<string>()
  const day = days.find((d) => d.date === (picked ?? today)) ?? days[0]
  if (!day) return null
  return (
    <div className={className}>
      <div role="tablist" aria-label="Días de la semana" className="grid grid-cols-7 gap-1.5">
        {days.map((d) => {
          const on = d.date === day.date
          return (
            <button
              key={d.date} type="button" role="tab" aria-selected={on} onClick={() => setPicked(d.date)}
              aria-label={`${d.dayName} ${dayNumber(d.date)}, ${d.activities.length} ${d.activities.length === 1 ? 'actividad' : 'actividades'}${d.isOverloaded ? ', sobrecargado' : ''}`}
              className={cn('press flex min-h-[84px] flex-col items-center rounded-[14px] px-1 pb-2 pt-2.5', on ? 'bg-mint text-mintink' : 'bg-s1 text-text')}
            >
              <span className={cn('text-[12px] font-semibold', !on && 'text-muted')}>{d.dayName.slice(0, 3)}</span>
              <span className="num text-[19px] font-bold leading-7">{dayNumber(d.date)}</span>
              <span className={cn('mt-auto h-1.5 w-full max-w-7 overflow-hidden rounded-full', on ? 'bg-black/20' : 'bg-s3')}>
                <span className="block h-full rounded-full" style={{ width: `${load(d) * 100}%`, background: on ? 'currentColor' : d.isOverloaded ? 'var(--danger)' : 'var(--accent)' }} />
              </span>
            </button>
          )
        })}
      </div>

      <div className="mt-6 flex items-center justify-between gap-3">
        <h2 className="h-sec">{day.date === today ? 'Hoy' : `${day.dayName} ${dayNumber(day.date)}`}</h2>
        <OverloadBadge minutes={day.totalPlannedMinutes} max={day.maxAllowedMinutes} isOverloaded={day.isOverloaded} />
      </div>
      <p className="kick num">{formatDuration(day.totalPlannedMinutes)} planeadas de {formatDuration(day.maxAllowedMinutes)}</p>
      {day.activities.length > 0
        ? <ul className="mt-3 space-y-2">{day.activities.map((a) => <li key={a.id}><ActivityCard activity={a} onComplete={onComplete} /></li>)}</ul>
        : (
          <div className="s1 mt-3 px-4 py-5">
            <p className="text-[15px] font-semibold">Día libre</p>
            <p className="meta mt-0.5">No hay nada planeado.</p>
            {onAdd && <button type="button" onClick={onAdd} className="cta2 press mt-4 min-h-11 px-4 text-[14px]">Planear actividad</button>}
          </div>
        )}
    </div>
  )
}
