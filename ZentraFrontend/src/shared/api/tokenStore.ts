import { createEmitter } from '@/shared/lib/emitter'

const KEY = 'zentra-tokens'

export interface StoredSession {
  userId: string
  email: string
  fullName: string
  accessToken: string
  refreshToken: string
  expiresAt: string
  userDeviceId?: string | null
  /** Client-generated id sent on login + refresh-token. */
  deviceIdentifier: string
  remember: boolean
}

let cache: StoredSession | null | undefined

export const sessionExpired = createEmitter<void>()
export const sessionChanged = createEmitter<StoredSession | null>()

export function readSession(): StoredSession | null {
  if (cache !== undefined) return cache
  if (typeof window === 'undefined') return null
  const raw = window.sessionStorage.getItem(KEY) ?? window.localStorage.getItem(KEY)
  try { cache = raw ? (JSON.parse(raw) as StoredSession) : null } catch { cache = null }
  return cache
}

export function writeSession(session: StoredSession | null) {
  cache = session
  window.sessionStorage.removeItem(KEY)
  window.localStorage.removeItem(KEY)
  if (session) {
    const raw = JSON.stringify(session)
    window.sessionStorage.setItem(KEY, raw)
    if (session.remember) window.localStorage.setItem(KEY, raw)
  }
  sessionChanged.emit(session)
}

/**
 * Another tab may have rotated the tokens already. Sending the stale refresh token would look like theft
 * to the API and close the session on this device, so pick up the newer one first.
 */
export function adoptNewerSession(): StoredSession | null {
  const current = readSession()
  if (!current?.remember) return current
  try {
    const stored = JSON.parse(window.localStorage.getItem(KEY) ?? 'null') as StoredSession | null
    if (stored && stored.userId === current.userId && Date.parse(stored.expiresAt) > Date.parse(current.expiresAt)) writeSession(stored)
  } catch { /* unreadable storage: keep the current session */ }
  return readSession()
}

export const getAccessToken = () => readSession()?.accessToken ?? null

const DEVICE_KEY = 'zentra-device-id'

/** Stable per-browser device identifier (generated once, kept in localStorage). */
export function getDeviceIdentifier(): string {
  let id = window.localStorage.getItem(DEVICE_KEY)
  if (!id) {
    id = typeof crypto.randomUUID === 'function' ? crypto.randomUUID() : `web-${Date.now()}-${Math.random().toString(36).slice(2)}`
    window.localStorage.setItem(DEVICE_KEY, id)
  }
  return id
}

export type DevicePlatform = 'ANDROID_APK' | 'WEB_DESKTOP' | 'WEB_MOBILE'

export function detectDevicePlatform(): DevicePlatform {
  const ua = navigator.userAgent
  const mobileUa = /Android|iPhone|iPad|iPod|Mobile/i.test(ua)
  const narrow = window.matchMedia?.('(max-width: 768px)').matches ?? false
  return mobileUa || narrow ? 'WEB_MOBILE' : 'WEB_DESKTOP'
}
