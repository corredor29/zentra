import type { DevicePlatform } from '@/shared/api/tokenStore'

/** Mirrors AuthTokensResponse. */
export interface AuthTokensResponse {
  userId: string
  email: string
  fullName: string
  accessToken: string
  refreshToken: string
  expiresAt: string
  userDeviceId?: string | null
  webhookSecretKey?: string | null
}

/** POST /api/auth/login */
export interface LoginRequest {
  email: string
  password: string
  deviceName: string
  devicePlatform: DevicePlatform
  deviceIdentifier: string
}

/** POST /api/auth/register */
export interface RegisterRequest extends LoginRequest {
  fullName: string
}

/** POST /api/auth/refresh-token */
export interface RefreshTokenRequest {
  accessToken: string
  refreshToken: string
  deviceIdentifier: string
}

export type NotificationType = 'MOBILE_PAYMENT_CAPTURED' | 'BUDGET_THRESHOLD_ALERT'

/**
 * GET /api/auth/notifications/unread item (RealtimeNotificationResponse).
 * Field names beyond `id` are still inferred — see `toRealtimeNotification`.
 */
export interface RealtimeNotificationResponse {
  id: string
  type: NotificationType
  title?: string | null
  message?: string | null
  createdAt: string
  isRead?: boolean
  payload?: unknown
}

/** @deprecated use RealtimeNotificationResponse */
export type UnreadNotificationResponse = RealtimeNotificationResponse

export type { DevicePlatform }

/** UI platform. API uses ANDROID_APK | WEB_DESKTOP | WEB_MOBILE; COMPONENTS.md uses web | android. */
export type AuthDevicePlatform = 'android' | 'web-mobile' | 'web-desktop'

/**
 * GET /api/auth/devices item (normalized). TODO(swagger): DTO field names inferred —
 * see `toAuthDevice` for accepted aliases.
 */
export interface AuthDevice {
  id: string
  name: string
  platform: AuthDevicePlatform
  lastSeenAt: string | null
  ip?: string | null
  current: boolean
  deviceIdentifier?: string | null
}
