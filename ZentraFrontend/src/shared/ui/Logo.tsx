/** Z whose base ends in a dot: what is left to spend today. Same geometry as public/favicon.svg and the Android icon. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="12 12 40 40" className={className} role="img" aria-label="Zentra">
      <path fill="var(--accent)" stroke="var(--accent)" strokeWidth={2} strokeLinejoin="round" d="M14 14h36v9L28 41h9v9H14v-9l22-18H14z" />
      <circle cx="45.5" cy="45.5" r="5.5" fill="var(--text)" />
    </svg>
  )
}

export function LogoWordmark({ className }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2 text-[18px] font-semibold tracking-[-.045em] text-text ${className ?? ''}`}>
      <LogoMark className="size-[22px]" /><span aria-hidden>zentra</span>
    </span>
  )
}
