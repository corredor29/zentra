import type { Health } from './types'
import { cn } from './cn'

const config: Record<Health, { label: string; icon: string; cls: string }> = {
  GREEN: { label: 'En control', icon: '●', cls: 'bg-ok-soft text-ok' },
  YELLOW: { label: 'Atento', icon: '▲', cls: 'bg-warn-soft text-warn' },
  RED: { label: 'Excedido', icon: '■', cls: 'bg-danger-soft text-danger' },
}

export interface StatusPillProps { health: Health; label?: string; className?: string }

/** Renders API-provided health only; never derive health client-side. */
export function StatusPill({ health, label, className }: StatusPillProps) {
  const c = config[health]
  return (
    <span className={cn('inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-semibold whitespace-nowrap', c.cls, className)}>
      <span aria-hidden className="text-[10px]">{c.icon}</span>
      {label ?? c.label}
    </span>
  )
}
