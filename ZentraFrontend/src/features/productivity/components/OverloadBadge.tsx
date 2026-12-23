import { cn } from '@/shared/ui'

export interface OverloadBadgeProps {
  minutes: number
  max: number
  /** API flag — source of truth for overload. */
  isOverloaded: boolean
  className?: string
}

/** v2.2 pill: danger "+N min" when API says overloaded; warn "Casi lleno" at ≥85% (display rule). */
export function OverloadBadge({ minutes, max, isOverloaded, className }: OverloadBadgeProps) {
  if (isOverloaded) return <span className={cn('pill p-danger num', className)}><i />+{Math.max(0, minutes - max)} min</span>
  if (max > 0 && minutes / max >= 0.85) return <span className={cn('pill p-warn', className)}><i />Casi lleno</span>
  return null
}
