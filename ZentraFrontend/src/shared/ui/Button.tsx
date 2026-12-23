import type { ReactNode } from 'react'
import { Pressable, type PressableProps } from './Pressable'
import { cn } from './cn'

export interface ButtonProps extends PressableProps {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger'
  size?: 'sm' | 'md' | 'lg'
  loading?: boolean
  icon?: ReactNode
  fullWidth?: boolean
}

const variants = {
  primary: 'bg-accent text-on-accent hover:bg-accent-hover',
  secondary: 'bg-card text-ink border border-line-strong',
  ghost: 'bg-transparent text-ink',
  danger: 'bg-danger-soft text-danger',
} as const
const sizes = { sm: 'h-11 px-3 text-sm', md: 'h-12 px-4 text-base', lg: 'h-14 px-5 text-base' } as const

export function Button({ variant = 'primary', size = 'md', loading, icon, fullWidth, className, children, disabled, ...rest }: ButtonProps) {
  return (
    <Pressable
      {...rest}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={cn('gap-2 rounded-sm font-semibold', variants[variant], sizes[size], fullWidth && 'w-full', className)}
    >
      {loading ? <span className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent" aria-hidden /> : icon}
      {children}
    </Pressable>
  )
}
