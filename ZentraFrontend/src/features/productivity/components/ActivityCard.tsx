import { Money, cn } from '@/shared/ui'
import type { ActivityItemResponse } from '../types'

export interface ActivityCardProps {
  activity: ActivityItemResponse
  onComplete?: (activity: ActivityItemResponse) => void
  className?: string
}

/** v2.2 s2 card; tap opens the activity actions. Completed = opacity-60 + line-through. */
export function ActivityCard({ activity, onComplete, className }: ActivityCardProps) {
  const done = activity.isCompleted
  const amount = activity.reservedAmount ?? 0
  return (
    <button
      type="button"
      aria-label={done ? `${activity.title} · completada` : `Abrir ${activity.title}`}
      disabled={done || !onComplete}
      onClick={() => onComplete?.(activity)}
      className={cn('press s2 block w-full p-3 text-left', done && 'opacity-60', className)}
    >
      <p className={cn('truncate text-[14px] text-text', done ? 'line-through' : 'font-medium')}>{activity.title}</p>
      <p className="mt-1 flex justify-between gap-2 text-[12px] text-muted">
        <span className="num">{activity.estimatedDurationMinutes} min</span>
        {(amount > 0 || activity.linkedInstallmentLabel) && (
          <span className="num truncate text-text">
            {amount > 0 && <Money value={amount} size="sm" />}
            {activity.linkedInstallmentLabel ? `${amount > 0 ? ' · ' : ''}${activity.linkedInstallmentLabel}` : ''}
          </span>
        )}
      </p>
    </button>
  )
}
