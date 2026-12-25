import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { deviceLock, isLockOn } from '@/shared/lib/deviceLock'
import { isNative } from '@/shared/lib/platform'
import { LogoWordmark } from '@/shared/ui'

const GRACE_MS = 60_000

/** Asks for the fingerprint when the app opens and after a minute away. */
export function LockGate({ children }: { children: ReactNode }) {
  const [locked, setLocked] = useState(() => isNative && isLockOn())
  const [opened, setOpened] = useState(!locked) // the screens stay mounted afterwards, so a form is not lost
  const asking = useRef(false)

  const unlock = useCallback(async () => {
    if (asking.current) return
    asking.current = true
    try {
      // A phone without a screen lock cannot ask for anything, and must not leave the user out
      const { available } = await deviceLock.isAvailable()
      if (!available || (await deviceLock.authenticate({ title: 'Abrir Zentra' })).ok) { setLocked(false); setOpened(true) }
    } catch { /* stays locked: the button tries again */ } finally { asking.current = false }
  }, [])

  useEffect(() => {
    if (!isNative) return
    if (isLockOn()) { void deviceLock.setPrivate({ on: true }).catch(() => undefined); void unlock() }
    let hiddenAt = 0
    const onChange = () => {
      if (!isLockOn() || asking.current) return
      if (document.visibilityState === 'hidden') hiddenAt = Date.now()
      else if (hiddenAt && Date.now() - hiddenAt > GRACE_MS) { setLocked(true); void unlock() }
    }
    document.addEventListener('visibilitychange', onChange)
    return () => document.removeEventListener('visibilitychange', onChange)
  }, [unlock])

  return (
    <>
      {opened && <div inert={locked} hidden={locked}>{children}</div>}
      {locked && (
        <div data-locked className="fixed inset-0 z-[100] flex flex-col items-center justify-center gap-8 bg-bg px-8 text-center">
          <LogoWordmark />
          <button type="button" onClick={() => void unlock()} className="cta press h-14 w-full max-w-[320px] text-[16px]">Desbloquear</button>
        </div>
      )}
    </>
  )
}
