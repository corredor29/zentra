import type { ReactNode } from 'react'
import { LuChevronRight, Pressable, cn } from '@/shared/ui'

export function SettingsSection({ index, label, children, note }: { index: string; label: string; children: ReactNode; note?: ReactNode }) {
  return (
    <section className="mt-6">
      <p className="kick mb-2">{index} · {label}</p>
      <div className="s1 divide overflow-hidden">{children}</div>
      {note && <p className="mt-2 px-1 text-[12px] text-muted">{note}</p>}
    </section>
  )
}

export interface SettingsRowProps {
  title: string
  hint?: string
  icon?: ReactNode
  trailing?: ReactNode
  chevron?: boolean
  danger?: boolean
  onPress?: () => void
  ariaPressed?: boolean
}

export function SettingsRow({ title, hint, icon, trailing, chevron, danger, onPress, ariaPressed }: SettingsRowProps) {
  const body = (
    <>
      {icon && <span className={cn('grid size-9 shrink-0 place-items-center rounded-full', danger ? 'bg-danger-soft text-danger' : 'bg-s2 text-text')}>{icon}</span>}
      <span className="min-w-0 flex-1 text-left">
        <span className={cn('block truncate text-[15px] font-semibold', danger ? 'text-danger' : 'text-ink')}>{title}</span>
        {hint && <span className="mt-0.5 block text-[13px] text-muted">{hint}</span>}
      </span>
      {trailing}
      {chevron && <LuChevronRight className="size-5 shrink-0 text-muted" aria-hidden />}
    </>
  )
  const cls = 'flex w-full min-h-[56px] items-center gap-3 px-4 py-3'
  if (!onPress) return <div className={cls}>{body}</div>
  return <Pressable minSize={56} onPress={onPress} aria-pressed={ariaPressed} className={cn(cls, '!justify-start active:scale-100 active:bg-s2')}>{body}</Pressable>
}
