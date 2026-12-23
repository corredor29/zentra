import { useEffect, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { cn } from './cn'

export interface SheetProps {
  open: boolean
  onClose: () => void
  title?: string
  snap?: '70%' | 'full'
  dismissible?: boolean
  children?: ReactNode
  className?: string
}

export function Sheet({ open, onClose, title, snap = '70%', dismissible = true, children, className }: SheetProps) {
  const [mounted, setMounted] = useState(open)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    if (open) {
      setMounted(true)
      const id = requestAnimationFrame(() => requestAnimationFrame(() => setVisible(true)))
      return () => cancelAnimationFrame(id)
    }
    setVisible(false)
    const t = window.setTimeout(() => setMounted(false), 200)
    return () => window.clearTimeout(t)
  }, [open])

  useEffect(() => {
    if (!open || !dismissible) return
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, dismissible, onClose])

  if (!mounted) return null
  return createPortal(
    <div className="fixed inset-0 z-50" role="presentation">
      <div
        className={cn('absolute inset-0 bg-ink/40 transition-opacity duration-[var(--duration-sheet)] ease-[var(--ease-out)] dark:bg-black/60', visible ? 'opacity-100' : 'opacity-0')}
        onClick={dismissible ? onClose : undefined}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={cn(
          'absolute inset-x-0 bottom-0 mx-auto flex w-full max-w-[480px] flex-col rounded-t-lg bg-raised shadow-[var(--shadow-2)]',
          'transition-transform duration-[var(--duration-sheet)]',
          visible ? 'translate-y-0 ease-[var(--ease-out)]' : 'translate-y-full ease-[var(--ease-in)]',
          snap === 'full' ? 'h-[calc(100dvh-env(safe-area-inset-top))]' : 'max-h-[70dvh]',
          className,
        )}
        style={{ paddingBottom: 'max(16px, env(safe-area-inset-bottom))' }}
      >
        <div className="flex justify-center pt-2 pb-1" aria-hidden>
          <span className="h-1 w-10 rounded-full bg-line-strong" />
        </div>
        {title && <h2 className="px-4 pt-1 pb-2 text-h3 font-semibold text-ink">{title}</h2>}
        <div className="overflow-y-auto overscroll-contain px-2">{children}</div>
      </div>
    </div>,
    document.body,
  )
}
