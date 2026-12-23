import type { ReactNode } from 'react'
import { Button } from './Button'
import { cn } from './cn'

export interface EmptyStateProps {
  icon?: ReactNode
  title: string
  description?: string
  action?: { label: string; onClick: () => void }
  className?: string
}

export function EmptyState({ icon, title, description, action, className }: EmptyStateProps) {
  return (
    <div className={cn('flex flex-col items-center gap-2 rounded-md border border-line bg-card px-4 py-8 text-center', className)}>
      {icon && <div aria-hidden className="text-muted">{icon}</div>}
      <p className="text-h3 font-semibold text-ink">{title}</p>
      {description && <p className="text-sm text-muted">{description}</p>}
      {action && <Button className="mt-2" onPress={action.onClick}>{action.label}</Button>}
    </div>
  )
}
