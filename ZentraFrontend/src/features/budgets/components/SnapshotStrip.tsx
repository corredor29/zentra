import { cn } from '@/shared/ui'
import type { DailySnapshot } from '../types'

export interface SnapshotStripProps { snapshots: DailySnapshot[]; className?: string }

const wd = (iso: string) => new Intl.DateTimeFormat('es-CO', { weekday: 'narrow' }).format(new Date(`${iso}T12:00:00`)).toUpperCase()

/** Each bar = real % of daily limit used (value shown). Over 100% uses danger. */
export function SnapshotStrip({ snapshots, className }: SnapshotStripProps) {
  return (
    <ul className={cn('flex items-end gap-2', className)}>
      {snapshots.map((s) => {
        const ratio = s.limit > 0 ? s.spent / s.limit : 0
        const pct = Math.round(ratio * 100)
        return (
          <li key={s.date} className="flex flex-1 flex-col items-center gap-1">
            <span className={cn('num mono text-[10.5px]', ratio > 1 ? 'text-danger' : 'text-muted')}>{pct}%</span>
            <div className="relative h-16 w-full overflow-hidden rounded-[6px] bg-[var(--s2)]">
              <div
                className="absolute inset-0 origin-bottom transition-transform duration-300"
                style={{ transform: `scaleY(${Math.min(ratio, 1)})`, background: ratio > 1 ? 'var(--danger)' : 'var(--accent)' }}
              />
            </div>
            <span className="meta">{wd(s.date)}</span>
          </li>
        )
      })}
    </ul>
  )
}
