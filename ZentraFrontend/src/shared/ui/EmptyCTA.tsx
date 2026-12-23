import type { ReactNode } from 'react'
import { cn } from './cn'
import { LuArrowUpRight, LuPlus } from './icons'

export interface EmptyCTAProps {
  label: string
  onPress: () => void
  /** Icon after label — arrow (budget) or plus (tx). Default arrow. */
  icon?: 'arrow' | 'plus' | ReactNode
  secondary?: { label: string; onPress: () => void }
  className?: string
  /** Leave room for FAB (pr-[72px]). Default true. */
  fabClearance?: boolean
}

/** v2.3 EmptyCTA — mint asymmetric CTA + optional text secondary link. */
export function EmptyCTA({
  label,
  onPress,
  icon = 'arrow',
  secondary,
  className,
  fabClearance = true,
}: EmptyCTAProps) {
  const glyph =
    icon === 'arrow' ? <LuArrowUpRight className="size-5" /> :
    icon === 'plus' ? <LuPlus className="size-5" /> :
    icon

  return (
    <div className={cn('mt-auto in', fabClearance && 'pr-[72px]', className)} style={{ ['--i' as string]: 8 }}>
      <button type="button" onClick={onPress} className="empty-cta press w-full">
        {label}
        {glyph}
      </button>
      {secondary && (
        <p className="mt-3 text-center">
          <button type="button" onClick={secondary.onPress} className="empty-link">
            {secondary.label}
          </button>
        </p>
      )}
    </div>
  )
}
