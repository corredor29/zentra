import type { CSSProperties, ReactNode } from 'react'
import { cn } from './cn'

export interface EmptyPosterProps {
  /** Display word, e.g. CERO / SIN */
  word: string
  /** 0-based index of the outline letter (`.o`) */
  outlineIndex?: number
  ariaLabel?: string
  rail?: ReactNode
  /** Small mono line under the word */
  kicker?: string
  children?: ReactNode
  className?: string
  /** Atmosphere layers (bloom/grain/scan/vig). Default true. */
  atmosphere?: boolean
}

const i = (n: number) => ({ ['--i' as string]: n }) as CSSProperties

/** v2.3 EmptyPoster — typography-as-image, full viewport. Never a centered dead card. */
export function EmptyPoster({
  word,
  outlineIndex,
  ariaLabel,
  rail,
  kicker,
  children,
  className,
  atmosphere = true,
}: EmptyPosterProps) {
  const letters = word.split('')
  return (
    <div className={cn('empty-poster relative z-10 flex min-h-[min(640px,calc(100dvh-220px))] flex-col', className)}>
      {atmosphere && (
        <>
          <div aria-hidden className="bloom-shard -left-[180px] top-[80px]" />
          <div aria-hidden className="bloom-shard -right-[280px] top-[420px] !opacity-25" style={{ transform: 'rotate(155deg)' }} />
          <div aria-hidden className="grain grain-10" />
          <div aria-hidden className="scan" />
          <div aria-hidden className="vig-2" />
        </>
      )}
      {rail && <div className="relative z-10">{rail}</div>}
      <h1 className="empty-word relative z-10 -ml-[14px] mt-4" aria-label={ariaLabel ?? word}>
        {letters.map((ch, idx) => (
          <span
            key={`${ch}-${idx}`}
            className={cn('reveal', outlineIndex === idx && 'o')}
            style={i(idx)}
            aria-hidden
          >
            {ch}
          </span>
        ))}
      </h1>
      {kicker && (
        <p className="meta relative z-10 -ml-[6px] mt-1 tracking-[.4em] text-mint/70 in" style={i(letters.length)}>
          {kicker}
        </p>
      )}
      <div className="relative z-10 flex flex-1 flex-col">{children}</div>
    </div>
  )
}

export function EmptyRail({ index = '00', label }: { index?: string; label: string }) {
  return (
    <p className="empty-rail mt-5 in" style={i(0)}>
      <b>{index}</b> {label}
    </p>
  )
}
