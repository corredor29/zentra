import { registerPlugin } from '@capacitor/core'

interface DeviceLockPlugin {
  /** False when the phone itself has no fingerprint, PIN or pattern. */
  isAvailable(): Promise<{ available: boolean }>
  authenticate(options: { title: string }): Promise<{ ok: boolean }>
  /** Hides the content in the recent apps list and blocks screenshots. */
  setPrivate(options: { on: boolean }): Promise<void>
}

/** Implemented in android/…/security/DeviceLockPlugin.kt. */
export const deviceLock = registerPlugin<DeviceLockPlugin>('DeviceLock')

const KEY = 'zentra-lock'
export const isLockOn = () => localStorage.getItem(KEY) === '1'

/** Changing it asks for the fingerprint first. Resolves false when the user cancels. */
export async function setLock(on: boolean): Promise<boolean> {
  if (!(await deviceLock.isAvailable()).available) throw new Error('Primero pon huella, PIN o patrón en los ajustes del teléfono.')
  if (!(await deviceLock.authenticate({ title: on ? 'Activar el bloqueo' : 'Quitar el bloqueo' })).ok) return false
  if (on) localStorage.setItem(KEY, '1'); else localStorage.removeItem(KEY)
  await deviceLock.setPrivate({ on })
  return true
}
