import type { Health } from './types'
import { cn } from './cn'

export interface ProgressBarProps {
  /** 0..1.5 ratio (overflow >1 shows danger cap). */
  value: number
  health?: Health
  reservedValue?: number
  label?: string
  className?: string
}

const barColor: Record<Health, string> = { GREEN: 'bg-ok-bar', YELLOW: 'bg-warn-bar', RED: 'bg-danger-bar' }

export function ProgressBar({ value, health = 'GREEN', reservedValue, label, className }: ProgressBarProps) {
  const clamped = Math.min(Math.max(value, 0), 1)
  const reserved = reservedValue != null ? Math.min(Math.max(reservedValue, 0), 1) : null
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(value * 100)}
      className={cn('relative h-1.5 w-full overflow-hidden rounded-full bg-line', className)}
    >
      {reserved != null && (
        <div className="absolute inset-0 origin-left bg-line-strong transition-transform duration-[var(--duration-sheet)] ease-[var(--ease-out)]" style={{ transform: `scaleX(${reserved})` }} />
      )}
      <div className={cn('absolute inset-0 origin-left transition-transform duration-[var(--duration-sheet)] ease-[var(--ease-out)]', barColor[health])} style={{ transform: `scaleX(${clamped})` }} />
      {value > 1 && <div className="absolute inset-y-0 right-0 w-1 bg-danger" aria-hidden />}
    </div>
  )
}
