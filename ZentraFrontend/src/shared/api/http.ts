import { apiBaseUrl } from '@/shared/lib/config'
import { adoptNewerSession, getDeviceIdentifier, readSession, sessionExpired, writeSession, type StoredSession } from './tokenStore'
import { AUTH_PATHS } from './paths'

export class ApiError extends Error {
  readonly status: number
  readonly code?: string
  readonly details?: unknown
  constructor(status: number, message: string, code?: string, details?: unknown) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.code = code
    this.details = details
  }
}

/** The request never got an answer: the session and the data on screen are still valid. */
const offlineError = () => new ApiError(0, 'Sin conexión. Revisa tu internet e intenta de nuevo.', 'NETWORK')

export interface ApiFetchInit extends Omit<RequestInit, 'body'> {
  body?: unknown
  /** Skip Authorization header + refresh logic (login/refresh). */
  anonymous?: boolean
  query?: Record<string, string | number | boolean | null | undefined>
}

function buildUrl(path: string, query?: ApiFetchInit['query']) {
  const url = `${apiBaseUrl}${path.startsWith('/') ? path : `/${path}`}`
  if (!query) return url
  const qs = new URLSearchParams()
  for (const [k, v] of Object.entries(query)) if (v !== undefined && v !== null && v !== '') qs.set(k, String(v))
  const s = qs.toString()
  return s ? `${url}?${s}` : url
}

/** Parses RFC7807 ProblemDetails / ASP.NET validation errors / plain messages. */
async function toApiError(res: Response): Promise<ApiError> {
  let body: unknown
  const text = await res.text().catch(() => '')
  try { body = text ? JSON.parse(text) : undefined } catch { body = text }
  if (body && typeof body === 'object') {
    const b = body as { title?: string; detail?: string; message?: string; error?: string; code?: string; errors?: Record<string, string[]> | string[] }
    const validation = b.errors && !Array.isArray(b.errors) ? Object.values(b.errors).flat()[0] : Array.isArray(b.errors) ? b.errors[0] : undefined
    const message = b.detail || b.message || b.error || validation || b.title || res.statusText
    return new ApiError(res.status, message || `Error ${res.status}`, b.code, body)
  }
  return new ApiError(res.status, (typeof body === 'string' && body) || res.statusText || `Error ${res.status}`)
}

let refreshing: Promise<StoredSession | null> | null = null

/**
 * POST refresh-token once (deduped across concurrent 401s).
 * Resolves null only when the API rejects the token; throws when it could not be reached.
 */
export function refreshSession(): Promise<StoredSession | null> {
  if (refreshing) return refreshing
  const previousToken = readSession()?.accessToken
  const current = adoptNewerSession()
  if (!current?.refreshToken) return Promise.resolve(null)
  if (current.accessToken !== previousToken && Date.parse(current.expiresAt) > Date.now()) return Promise.resolve(current)
  refreshing = (async () => {
    try {
      const res = await fetch(buildUrl(AUTH_PATHS.refresh), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        credentials: 'omit',
        body: JSON.stringify({
          accessToken: current.accessToken,
          refreshToken: current.refreshToken,
          deviceIdentifier: current.deviceIdentifier ?? getDeviceIdentifier(),
        }),
      }).catch(() => { throw offlineError() })
      if (res.status === 400 || res.status === 401) return null
      if (!res.ok) throw await toApiError(res)
      const t = (await res.json()) as Partial<StoredSession>
      // Response = AuthTokensResponse; keep remember + deviceIdentifier from the current session.
      const next: StoredSession = { ...current, ...t, webhookSecretKey: t.webhookSecretKey ?? current.webhookSecretKey, deviceIdentifier: current.deviceIdentifier, remember: current.remember } as StoredSession
      writeSession(next)
      return next
    } finally {
      refreshing = null
    }
  })()
  return refreshing
}

export async function apiFetch<T>(path: string, init: ApiFetchInit = {}): Promise<T> {
  const { body, anonymous, query, headers, ...rest } = init
  const doFetch = (token?: string | null) => {
    const h = new Headers(headers)
    h.set('Accept', 'application/json')
    if (body !== undefined && !(body instanceof FormData)) h.set('Content-Type', 'application/json')
    if (token) h.set('Authorization', `Bearer ${token}`)
    return fetch(buildUrl(path, query), {
      ...rest,
      headers: h,
      credentials: 'omit',
      body: body === undefined ? undefined : body instanceof FormData ? body : JSON.stringify(body),
    }).catch(() => { throw offlineError() })
  }

  let res = await doFetch(anonymous ? null : readSession()?.accessToken)

  if (res.status === 401 && !anonymous) {
    const refreshed = await refreshSession()
    if (!refreshed) {
      sessionExpired.emit()
      throw new ApiError(401, 'Tu sesión expiró.', 'SESSION_EXPIRED')
    }
    res = await doFetch(refreshed.accessToken)
    if (res.status === 401) {
      sessionExpired.emit()
      throw new ApiError(401, 'Tu sesión expiró.', 'SESSION_EXPIRED')
    }
  }

  if (!res.ok) throw await toApiError(res)
  if (res.status === 204) return undefined as T
  const text = await res.text()
  return (text ? JSON.parse(text) : undefined) as T
}

export const api = {
  get: <T>(path: string, init?: ApiFetchInit) => apiFetch<T>(path, { ...init, method: 'GET' }),
  post: <T>(path: string, body?: unknown, init?: ApiFetchInit) => apiFetch<T>(path, { ...init, method: 'POST', body }),
  put: <T>(path: string, body?: unknown, init?: ApiFetchInit) => apiFetch<T>(path, { ...init, method: 'PUT', body }),
  patch: <T>(path: string, body?: unknown, init?: ApiFetchInit) => apiFetch<T>(path, { ...init, method: 'PATCH', body }),
  delete: <T>(path: string, init?: ApiFetchInit) => apiFetch<T>(path, { ...init, method: 'DELETE' }),
}
