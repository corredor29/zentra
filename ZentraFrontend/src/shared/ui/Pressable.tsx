import type { ButtonHTMLAttributes, CSSProperties, ReactNode } from 'react'
import { useRef } from 'react'
import { cn } from './cn'

export interface PressableProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'onClick'> {
  onPress?: () => void
  onLongPress?: () => void
  minSize?: number
  children?: ReactNode
}

export function Pressable({ onPress, onLongPress, minSize = 48, className, style, children, type = 'button', ...rest }: PressableProps) {
  const timer = useRef<number | null>(null)
  const longFired = useRef(false)
  const size = Math.max(44, minSize)
  const clear = () => { if (timer.current) window.clearTimeout(timer.current); timer.current = null }

  return (
    <button
      type={type}
      {...rest}
      style={{ minWidth: size, minHeight: size, ...style } as CSSProperties}
      className={cn(
        'inline-flex items-center justify-center select-none touch-manipulation outline-none',
        'transition-transform duration-[var(--duration-micro)] ease-[var(--ease-out)] active:scale-[.98]',
        'focus-visible:ring-2 focus-visible:ring-accent disabled:opacity-50 disabled:pointer-events-none',
        className,
      )}
      onPointerDown={onLongPress ? () => { longFired.current = false; timer.current = window.setTimeout(() => { longFired.current = true; onLongPress() }, 500) } : undefined}
      onPointerUp={onLongPress ? clear : undefined}
      onPointerLeave={onLongPress ? clear : undefined}
      onClick={() => { if (longFired.current) { longFired.current = false; return } onPress?.() }}
    >
      {children}
    </button>
  )
}
