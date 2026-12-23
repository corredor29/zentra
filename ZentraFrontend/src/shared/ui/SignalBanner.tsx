import { useEffect, useRef, type ReactNode } from 'react'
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
  info: 'text-info',
  ok: 'text-ok',
  warn: 'text-warn',
  danger: 'text-danger',
}

export function SignalBanner({ kind, tone = 'info', title, body, action, onDismiss, autoHideMs = 6000, icon, className }: SignalBannerProps) {
  // The host passes a new callback on every render: depending on it would restart the countdown each time.
  const dismissRef = useRef(onDismiss)
  useEffect(() => { dismissRef.current = onDismiss })
  useEffect(() => {
    if (!autoHideMs) return
    const t = window.setTimeout(() => dismissRef.current?.(), autoHideMs)
    return () => window.clearTimeout(t)
  }, [autoHideMs])

  return (
    <div
      role={tone === 'danger' || tone === 'warn' ? 'alert' : 'status'}
      data-kind={kind}
      className={cn('flex items-start gap-2 rounded-md border border-line bg-s2 p-3 shadow-[var(--shadow-1)]', tones[tone], className)}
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
