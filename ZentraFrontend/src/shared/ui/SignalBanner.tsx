import { useEffect, type ReactNode } from 'react'
import { Pressable } from './Pressable'
import { cn } from './cn'
import { CloseIcon } from './icons'

export type SignalKind = 'DailyLimitUpdated' | 'MobilePaymentCaptured' | 'BudgetThresholdAlert' | 'WeeklyActivitySynced'
export type SignalTone = 'info' | 'ok' | 'warn' | 'danger'

export interface SignalBannerProps {
  kind: SignalKind
  tone?: SignalTone
  title: string
  body?: string
  action?: { label: string; onClick: () => void }
  onDismiss?: () => void
  autoHideMs?: number
  icon?: ReactNode
  className?: string
}

const tones: Record<SignalTone, string> = {
  info: 'bg-info-soft text-info',
  ok: 'bg-ok-soft text-ok',
  warn: 'bg-warn-soft text-warn',
  danger: 'bg-danger-soft text-danger',
}

export function SignalBanner({ kind, tone = 'info', title, body, action, onDismiss, autoHideMs = 6000, icon, className }: SignalBannerProps) {
  useEffect(() => {
    if (!onDismiss || !autoHideMs) return
    const t = window.setTimeout(onDismiss, autoHideMs)
    return () => window.clearTimeout(t)
  }, [onDismiss, autoHideMs])

  return (
    <div
      role={tone === 'danger' || tone === 'warn' ? 'alert' : 'status'}
      data-kind={kind}
      className={cn('flex items-start gap-2 rounded-md border border-line p-3 shadow-[var(--shadow-1)]', tones[tone], className)}
    >
      {icon && <span aria-hidden className="mt-0.5">{icon}</span>}
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold">{title}</p>
        {body && <p className="text-sm text-ink-2">{body}</p>}
        {action && (
          <button type="button" className="mt-1 min-h-11 text-sm font-semibold underline underline-offset-2" onClick={action.onClick}>{action.label}</button>
        )}
      </div>
      {onDismiss && (
        <Pressable aria-label="Cerrar" minSize={44} className="-m-2 rounded-full" onPress={onDismiss}><CloseIcon /></Pressable>
      )}
    </div>
  )
}
