import { cn } from '@/shared/ui'
import type { ActivityItemResponse, DayColumnPlannerResponse } from '../types'
import { DayColumn } from './DayColumn'

export interface WeekBoardProps {
  weekStart: string
  days: DayColumnPlannerResponse[]
  dailyMaxWorkMinutes?: number
  today?: string
  onComplete?: (activity: ActivityItemResponse) => void
  /** Long-press move — not implemented yet (v1 shortcut). */
  onMove?: (activityId: string, toDay: string) => void
  className?: string
}

/** v2.2: horizontal snap scroller of 260px day columns (Lun–Dom). */
export function WeekBoard({ days, today, onComplete, className }: WeekBoardProps) {
  return (
    <div className={cn('scroll-x -mx-4 flex gap-3 px-4 pb-2', className)}>
      {days.map((d) => <DayColumn key={d.date} day={d} isToday={d.date === today} onComplete={onComplete} />)}
    </div>
  )
}
