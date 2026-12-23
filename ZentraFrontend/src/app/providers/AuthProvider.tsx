import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { authApi, SessionExpiredDialog, type AuthTokensResponse } from '@/features/auth'
import { ApiError } from '@/shared/api/http'
import { detectDevicePlatform, getAccessToken, getDeviceIdentifier, readSession, sessionChanged, sessionExpired, writeSession } from '@/shared/api/tokenStore'
import { bankCapture } from '@/shared/lib/bankCapture'
import { useMocks } from '@/shared/lib/config'
import { isNative } from '@/shared/lib/platform'

const MOCK_AUTH_KEY = 'zentra-auth'

export interface AuthUser {
  userId?: string
  email: string
  fullName?: string
  userDeviceId?: string | null
}

export interface LoginCredentials {
  email: string
  password: string
  remember: boolean
}

export interface RegisterCredentials {
  fullName: string
  email: string
  password: string
}

interface AuthContextValue {
  isAuthenticated: boolean
  user: AuthUser | null
  accessToken: string | null
  getAccessToken: () => string | null
  login: (credentials: LoginCredentials) => Promise<void>
  register: (credentials: RegisterCredentials) => Promise<void>
  logout: () => void
}

const AuthContext = createContext<AuthContextValue | null>(null)

export class AuthError extends Error {
  readonly code: 'INVALID_CREDENTIALS' | 'LOCKED' | 'NETWORK'
  constructor(code: AuthError['code'], message: string) {
    super(message)
    this.code = code
  }
}

function currentDevice() {
  const devicePlatform = detectDevicePlatform()
  return {
    deviceIdentifier: getDeviceIdentifier(),
    devicePlatform,
    deviceName: { ANDROID_APK: 'App Android', WEB_MOBILE: 'Navegador móvil', WEB_DESKTOP: 'Navegador de escritorio' }[devicePlatform],
  }
}

function readMockUser(): AuthUser | null {
  const raw = window.sessionStorage.getItem(MOCK_AUTH_KEY) ?? window.localStorage.getItem(MOCK_AUTH_KEY)
  if (!raw) return null
  try {
    const parsed = JSON.parse(raw) as AuthUser | 1
    return typeof parsed === 'object' && parsed ? parsed : { email: '' }
  } catch { return { email: '' } }
}

function readRealUser(): AuthUser | null {
  const s = readSession()
  return s ? { userId: s.userId, email: s.email, fullName: s.fullName, userDeviceId: s.userDeviceId } : null
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(() => (typeof window === 'undefined' ? null : useMocks ? readMockUser() : readRealUser()))
  const [accessToken, setAccessToken] = useState<string | null>(() => (useMocks ? null : getAccessToken()))
  const [expired, setExpired] = useState(false)

  useEffect(() => {
    if (useMocks) return
    const offChange = sessionChanged.on((s) => { setAccessToken(s?.accessToken ?? null); if (!s) setUser(null) })
    const offExpired = sessionExpired.on(() => setExpired(true))
    return () => { offChange(); offExpired() }
  }, [])

  const openSession = useCallback((t: AuthTokensResponse, remember: boolean) => {
    writeSession({
      userId: t.userId, email: t.email, fullName: t.fullName, accessToken: t.accessToken, refreshToken: t.refreshToken,
      expiresAt: t.expiresAt, userDeviceId: t.userDeviceId, deviceIdentifier: getDeviceIdentifier(), remember,
      webhookSecretKey: t.webhookSecretKey,
    })
    setUser({ userId: t.userId, email: t.email, fullName: t.fullName, userDeviceId: t.userDeviceId })
    setExpired(false)
  }, [])

  const login = useCallback(async ({ email, password, remember }: LoginCredentials) => {
    if (useMocks) {
      await new Promise((r) => setTimeout(r, 600))
      if (email.toLowerCase().startsWith('locked')) throw new AuthError('LOCKED', 'Demasiados intentos, espera 5 min.')
      if (password === 'error') throw new AuthError('INVALID_CREDENTIALS', 'Correo o contraseña incorrectos.')
      const next = { email }
      const value = JSON.stringify(next)
      window.sessionStorage.setItem(MOCK_AUTH_KEY, value)
      if (remember) window.localStorage.setItem(MOCK_AUTH_KEY, value)
      else window.localStorage.removeItem(MOCK_AUTH_KEY)
      setUser(next)
      return
    }
    try {
      openSession(await authApi.login({ email, password, ...currentDevice() }), remember)
    } catch (e) {
      if (e instanceof ApiError) {
        // Real API: 401 UnauthorizedAccess = wrong credentials; 400 Domain/Argument = invalid input. No lockout codes.
        if (e.status === 401) throw new AuthError('INVALID_CREDENTIALS', 'Correo o contraseña incorrectos.')
        if (e.status === 400) throw new AuthError('INVALID_CREDENTIALS', e.message || 'Correo o contraseña incorrectos.')
        throw new AuthError('NETWORK', e.message)
      }
      throw new AuthError('NETWORK', 'No pudimos conectar con el servidor.')
    }
  }, [openSession])

  /** Throws ApiError with the server's message (duplicate email, short password…). */
  const register = useCallback(async ({ fullName, email, password }: RegisterCredentials) => {
    if (useMocks) {
      window.sessionStorage.setItem(MOCK_AUTH_KEY, JSON.stringify({ email, fullName }))
      setUser({ email, fullName })
      return
    }
    openSession(await authApi.register({ fullName, email, password, ...currentDevice() }), true)
  }, [openSession])

  const clearLocal = useCallback(() => {
    window.sessionStorage.removeItem(MOCK_AUTH_KEY)
    window.localStorage.removeItem(MOCK_AUTH_KEY)
    if (!useMocks) writeSession(null)
    if (isNative) void bankCapture.stop().catch(() => undefined)
    setUser(null)
  }, [])

  const logout = useCallback(() => {
    // No single-token logout exists. Prefer revoking only this device (DELETE /api/auth/devices/{id});
    // fall back to logout-all (revokes every device) when the device id is unknown. Best-effort, fire-and-forget.
    if (!useMocks && getAccessToken()) {
      const deviceId = readSession()?.userDeviceId
      const call = deviceId ? authApi.revokeDevice(deviceId) : authApi.logoutAll()
      void call.catch(() => undefined).finally(clearLocal)
      return
    }
    clearLocal()
  }, [clearLocal])

  const value = useMemo<AuthContextValue>(
    () => ({ isAuthenticated: !!user, user, accessToken, getAccessToken, login, register, logout }),
    [user, accessToken, login, register, logout],
  )

  return (
    <AuthContext.Provider value={value}>
      {children}
      <SessionExpiredDialog open={expired} onRelogin={() => { setExpired(false); clearLocal() }} />
    </AuthContext.Provider>
  )
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
