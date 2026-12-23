import { LuCheck, LuChevronRight, cn, formatCop } from '@/shared/ui'
import { formatDuration } from '../lib/time'
import type { ActivityItemResponse } from '../types'

export interface ActivityCardProps {
  activity: ActivityItemResponse
  onComplete?: (activity: ActivityItemResponse) => void
  className?: string
}

/** Tap opens the activity's actions. */
export function ActivityCard({ activity, onComplete, className }: ActivityCardProps) {
  const done = activity.isCompleted
  const amount = activity.reservedAmount ?? 0
  const meta = [formatDuration(activity.estimatedDurationMinutes), amount > 0 && `Reserva ${formatCop(amount)}`, activity.linkedInstallmentLabel, done && 'Completada'].filter(Boolean).join(' · ')
  return (
    <button
      type="button"
      aria-label={done ? `${activity.title} · completada` : `Abrir ${activity.title}`}
      disabled={done || !onComplete}
      onClick={() => onComplete?.(activity)}
      className={cn('press s1 flex min-h-[64px] w-full items-center gap-3 px-4 py-3 text-left', className)}
    >
      <span aria-hidden className={cn('grid size-6 shrink-0 place-items-center rounded-full border-2', done ? 'border-mint bg-mint text-mintink' : 'border-line-strong')}>{done && <LuCheck className="size-3.5" />}</span>
      <span className="min-w-0 flex-1">
        <span className={cn('line-clamp-2 text-[15px] font-semibold', done && 'text-muted line-through')}>{activity.title}</span>
        <span className="num meta block">{meta}</span>
      </span>
      {!done && <LuChevronRight className="size-4 shrink-0 text-muted" />}
    </button>
  )
}
