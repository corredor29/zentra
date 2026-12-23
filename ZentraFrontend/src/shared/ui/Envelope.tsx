import type { CSSProperties, ReactNode } from 'react'
import { cn } from './cn'
import { LuLock } from './icons'
import { CategoryIcon } from './categoryIcon'
import { formatCop } from './Money'
import { categoryTone, type Tone } from './tone'

const HERO: Tone = { bg: 'var(--hero)', ink: 'var(--hero-ink)' }

function Flap() {
  return (
    <svg viewBox="0 0 100 20" preserveAspectRatio="none" aria-hidden="true">
      <path fill="currentColor" d="M0 4Q0 0 3 1.2L46.5 17.6Q50 19 53.5 17.6L97 1.2Q100 0 100 4V20H0Z" />
    </svg>
  )
}

const vars = (tone: Tone, left = 1) => ({ '--c': tone.bg, '--ci': tone.ink, '--left': Math.min(1, Math.max(0, left)) }) as CSSProperties

export interface HeroEnvelopeProps {
  /** Printed on the note: what the screen is about. */
  label: string
  amount: number
  tone?: Tone
  children?: ReactNode
  className?: string
}

/** Large envelope: the note carries the main figure, the front carries its context. */
export function HeroEnvelope({ label, amount, tone = HERO, children, className }: HeroEnvelopeProps) {
  const text = formatCop(amount)
  return (
    <section className={cn('env env-hero in', className)} style={vars(tone)}>
      <span className="env-back" aria-hidden />
      <div className="env-note px-4 pt-3">
        <p className="text-[14px] font-semibold leading-5">{label}</p>
        <p className="display" style={{ fontSize: `clamp(28px, ${Math.min(12.5, 118 / text.length)}vw, 52px)` }}>{text}</p>
      </div>
      <div className="env-front"><Flap /><div className="env-body px-5 pb-5 pt-3">{children}</div></div>
    </section>
  )
}

export function HeroFact({ label, children, className }: { label: string; children: ReactNode; className?: string }) {
  return <div className={className}><dt className="text-[13px] font-medium">{label}</dt><dd className="num text-[18px] font-bold tracking-[-.02em]">{children}</dd></div>
}

export interface EnvelopeTileProps {
  name: string
  iconName?: string
  colorHex?: string
  /** 0..1, how much of the note sticks out. */
  left: number
  amount: number
  detail: string
  status?: string
  locked?: boolean
  onPress?: () => void
}

/** One category or goal. State is always written, never told by colour alone. */
export function EnvelopeTile({ name, iconName, colorHex, left, amount, detail, status, locked, onPress }: EnvelopeTileProps) {
  return (
    <button type="button" onClick={onPress} className="env env-tile press" style={vars(categoryTone(colorHex), left)}>
      <span className="env-back" aria-hidden />
      <span className="env-note" aria-hidden />
      <span className="env-front">
        <Flap />
        <span className="env-body px-2.5 pb-3 pt-1">
          <span className="flex items-start gap-1 text-[14px] font-semibold leading-5 tracking-[-.01em]">
            {locked ? <LuLock className="mt-0.5 size-4 shrink-0" aria-label="Bloqueada" /> : <CategoryIcon name={iconName} className="mt-0.5 size-4 shrink-0" />}
            <span className="line-clamp-2">{name}</span>
          </span>
          <span className="num block truncate text-[20px] font-bold leading-7 tracking-[-.03em]">{formatCop(amount)}</span>
          <span className="num block truncate text-[12px] font-medium leading-4">{status ?? detail}</span>
        </span>
      </span>
    </button>
  )
}

export interface EmptyEnvelopeProps {
  title: string
  description: string
  action?: { label: string; onPress: () => void }
  secondary?: { label: string; onPress: () => void }
}

/** First-run screen: an open envelope with nothing in it yet. */
export function EmptyEnvelope({ title, description, action, secondary }: EmptyEnvelopeProps) {
  return (
    <div className="in flex flex-col items-center pt-8 text-center">
      <svg viewBox="0 0 200 150" className="w-[200px]" aria-hidden="true">
        <path d="M16 62 94 10q6-4 12 0l78 52v74q0 10-10 10H26q-10 0-10-10Z" fill="#3140C4" />
        <rect x="40" y="38" width="120" height="70" rx="8" fill="none" stroke="var(--paper)" strokeWidth="3" strokeDasharray="7 7" />
        <path d="M16 66q0-6 5-3l73 43q6 3 12 0l73-43q5-3 5 3v70q0 10-10 10H26q-10 0-10-10Z" fill="var(--hero)" />
      </svg>
      <h2 className="mt-6 max-w-[20ch] text-[24px] font-bold leading-[1.15] tracking-[-.025em] text-balance">{title}</h2>
      <p className="mt-2 max-w-[36ch] text-[15px] leading-[22px] text-muted text-pretty">{description}</p>
      {action && <button type="button" onClick={action.onPress} className="cta press mt-6 min-h-14 w-full max-w-[360px] px-5 text-[16px]">{action.label}</button>}
      {secondary && <button type="button" onClick={secondary.onPress} className="press tap mt-1 px-4 text-[14px] font-semibold text-mint">{secondary.label}</button>}
    </div>
  )
}
