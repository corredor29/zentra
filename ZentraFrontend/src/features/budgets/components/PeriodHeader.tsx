import { cn } from '@/shared/ui'
import type { MonthlyPeriod } from '../types'

export interface PeriodHeaderProps { period: MonthlyPeriod; daysLeft: number; onChange?: () => void; className?: string }

const dayMonth = (iso: string, withYear = false) =>
  new Intl.DateTimeFormat('es-CO', { day: 'numeric', month: 'short', ...(withYear ? { year: 'numeric' } : {}) })
    .format(new Date(`${iso}T12:00:00`)).replace(/\./g, '').replace(/ de /g, ' ')

export function PeriodHeader({ period, daysLeft, onChange, className }: PeriodHeaderProps) {
  const open = period.status === 'OPEN'
  const start = new Date(`${period.startDate}T12:00:00`).getDate()
  return (
    <div className={cn('flex items-center justify-between rounded-md border border-line bg-card px-4 py-3', className)}>
      <div>
        <p className={cn('text-micro font-semibold uppercase tracking-[.04em]', open ? 'text-accent' : 'text-muted')}>
          {open ? 'Periodo abierto' : 'Periodo cerrado'}
        </p>
        <p className="text-base font-medium text-ink">{start} – {dayMonth(period.endDate, true)}</p>
      </div>
      <button type="button" disabled={!onChange} onClick={onChange} className="min-h-11 rounded-full bg-bg px-3 text-sm font-semibold text-ink-2 num">
        {daysLeft} días
      </button>
    </div>
  )
}
