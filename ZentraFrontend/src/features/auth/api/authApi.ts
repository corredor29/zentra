import { api } from '@/shared/api/http'
import { AUTH_PATHS } from '@/shared/api/paths'
import { readSession } from '@/shared/api/tokenStore'
import { useMocks } from '@/shared/lib/config'
import { initialMockDevices } from '../mocks/mockDevices'
import type { AuthDevice, AuthDevicePlatform, AuthTokensResponse, LoginRequest, NotificationType, RegisterRequest, RealtimeNotificationResponse } from '../types'

type Loose = Record<string, unknown>
const s = (o: Loose, ...k: string[]) => { for (const key of k) if (o[key] != null && o[key] !== '') return String(o[key]); return undefined }
/** camelCase + PascalCase lookup. */
const sp = (o: Loose, ...k: string[]) => s(o, ...k.flatMap((x) => [x, x[0].toUpperCase() + x.slice(1)]))

function toPlatform(raw: string | undefined): AuthDevicePlatform {
  const v = (raw ?? '').toUpperCase()
  if (v.includes('ANDROID')) return 'android'
  if (v.includes('MOBILE')) return 'web-mobile'
  return 'web-desktop' // WEB_DESKTOP, 'web', unknown
}

/**
 * Maps a GET /api/auth/devices item. TODO(swagger): all names inferred.
 * current = id === session.userDeviceId, else deviceIdentifier === session.deviceIdentifier,
 * else an explicit isCurrent/current flag from the API.
 */
export function toAuthDevice(o: Loose, session?: { userDeviceId?: string | null; deviceIdentifier?: string | null } | null): AuthDevice {
  const id = sp(o, 'id', 'userDeviceId', 'deviceId') ?? ''
  const deviceIdentifier = sp(o, 'deviceIdentifier') ?? null
  const platform = toPlatform(sp(o, 'devicePlatform', 'platform'))
  const flag = o.isCurrent ?? o.IsCurrent ?? o.current ?? o.Current
  const current = (!!session?.userDeviceId && id === session.userDeviceId)
    || (!!session?.deviceIdentifier && deviceIdentifier === session.deviceIdentifier)
    || flag === true
  return {
    id,
    name: sp(o, 'deviceName', 'name') ?? (platform === 'android' ? 'Android' : 'Navegador'),
    platform,
    lastSeenAt: sp(o, 'lastSeenAt', 'lastSeenAtUtc', 'lastUsedAt', 'lastActivityAt', 'updatedAt', 'createdAt') ?? null,
    ip: sp(o, 'ip', 'ipAddress', 'lastIp') ?? null,
    current,
    deviceIdentifier,
  }
}

let mockDevices: AuthDevice[] | null = null
const mockDelay = () => new Promise((r) => setTimeout(r, 350))
const mockList = () => (mockDevices ??= initialMockDevices())

/** Maps RealtimeNotificationResponse; prefers documented names, tolerates variants (still inferred). */
export function toRealtimeNotification(o: Loose): RealtimeNotificationResponse {
  const rawType = (s(o, 'type', 'notificationType', 'eventType') ?? '').toUpperCase()
  const type: NotificationType = rawType.includes('BUDGET') || rawType.includes('THRESHOLD') ? 'BUDGET_THRESHOLD_ALERT' : 'MOBILE_PAYMENT_CAPTURED'
  return {
    id: s(o, 'id', 'notificationId') ?? '',
    type,
    title: s(o, 'title') ?? null,
    message: s(o, 'message', 'body') ?? null,
    createdAt: s(o, 'createdAt', 'createdAtUtc', 'occurredAt') ?? new Date().toISOString(),
    isRead: Boolean(o.isRead),
    payload: o.payload ?? o.payloadJson,
  }
}

export const authApi = {
  login: (body: LoginRequest) => api.post<AuthTokensResponse>(AUTH_PATHS.login, body, { anonymous: true }),
  /** Registers the user and this device; returns an open session like login. */
  register: (body: RegisterRequest) => api.post<AuthTokensResponse>(AUTH_PATHS.register, body, { anonymous: true }),
  /** 204. Revokes every device of the user. */
  logoutAll: () => api.post<void>(AUTH_PATHS.logoutAll),
  /** Revokes a single device session (preferred on logout). */
  revokeDevice: async (deviceId: string): Promise<void> => {
    if (useMocks) { await mockDelay(); mockDevices = mockList().filter((d) => d.id !== deviceId); return }
    return api.delete<void>(AUTH_PATHS.device(deviceId))
  },
  listDevices: async (): Promise<AuthDevice[]> => {
    if (useMocks) { await mockDelay(); return mockList().map((d) => ({ ...d })) }
    const session = readSession()
    const raw = await api.get<Loose[] | { items?: Loose[] }>(AUTH_PATHS.devices)
    const items = Array.isArray(raw) ? raw : raw?.items ?? []
    return items.map((o) => toAuthDevice(o, session))
  },
  unreadNotifications: async () => (await api.get<Loose[]>(AUTH_PATHS.notificationsUnread)).map(toRealtimeNotification),
  markNotificationRead: (notificationId: string) => api.patch<void>(AUTH_PATHS.notificationRead(notificationId)),
}
