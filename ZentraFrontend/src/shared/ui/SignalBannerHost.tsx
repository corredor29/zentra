import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react'
import { SignalBanner, type SignalBannerProps } from './SignalBanner'

export type SignalInput = Omit<SignalBannerProps, 'onDismiss' | 'className'> & {
  /** Stable id (e.g. server notification id) — duplicates are ignored. */
  id?: string
  /** Kept only in the bell inbox: it waits for the user instead of covering the screen. */
  inbox?: boolean
  /** Called after the user (or auto-hide) dismisses the banner. */
  onDismissed?: () => void
}
interface SignalItem extends SignalInput { id: string }

interface SignalContextValue {
  push: (signal: SignalInput) => string
  dismiss: (id: string) => void
}

const SignalContext = createContext<SignalContextValue | null>(null)

/** Provider holding the banner queue (fed by RealtimeProvider + local pushes). */
export function SignalBannerProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<SignalItem[]>([])
  const dismiss = useCallback((id: string) => {
    setItems((prev) => {
      prev.find((i) => i.id === id)?.onDismissed?.()
      return prev.filter((i) => i.id !== id)
    })
  }, [])
  const push = useCallback((signal: SignalInput) => {
    const id = signal.id ?? Math.random().toString(36).slice(2)
    setItems((prev) => (prev.some((i) => i.id === id) ? prev : [{ ...signal, id }, ...prev].slice(0, 6)))
    return id
  }, [])
  const value = useMemo(() => ({ push, dismiss }), [push, dismiss])
  return (
    <SignalContext.Provider value={value}>
      <SignalItemsContext.Provider value={items}>{children}</SignalItemsContext.Provider>
    </SignalContext.Provider>
  )
}

const SignalItemsContext = createContext<SignalItem[]>([])

export function useSignals(): SignalContextValue {
  const ctx = useContext(SignalContext)
  if (!ctx) throw new Error('useSignals must be used within SignalBannerProvider')
  return ctx
}

/** Read the live signal queue (used by Home ticker). */
export function useSignalItems() { return useContext(SignalItemsContext) }

export interface SignalBannerHostProps { max?: number }

export function SignalBannerHost({ max = 2 }: SignalBannerHostProps) {
  const items = useContext(SignalItemsContext).filter((i) => !i.inbox)
  const ctx = useContext(SignalContext)
  if (!items.length) return null
  return (
    <div aria-live="polite" className="pointer-events-none fixed inset-x-0 z-40 mx-auto flex max-w-[480px] flex-col gap-2 px-4" style={{ top: 'calc(env(safe-area-inset-top) + 8px)' }}>
      {items.slice(0, max).map(({ id, onDismissed: _od, inbox: _inbox, ...signal }) => (
        <div key={id} className="pointer-events-auto">
          <SignalBanner {...signal} onDismiss={() => ctx?.dismiss(id)} />
        </div>
      ))}
    </div>
  )
}
