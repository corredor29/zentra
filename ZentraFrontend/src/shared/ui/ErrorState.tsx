import { Button } from './Button'
import { cn } from './cn'

export interface ErrorStateProps { message: string; onRetry?: () => void; lastUpdatedAt?: string; className?: string }

export function ErrorState({ message, onRetry, lastUpdatedAt, className }: ErrorStateProps) {
  return (
    <div role="alert" className={cn('flex flex-col items-start gap-3 rounded-md border border-line bg-card p-4', className)}>
      <p className="text-base text-ink">{message}</p>
      {lastUpdatedAt && <p className="text-xs text-muted">Actualizado {lastUpdatedAt}</p>}
      {onRetry && <Button variant="secondary" size="sm" onPress={onRetry}>Reintentar</Button>}
    </div>
  )
}
