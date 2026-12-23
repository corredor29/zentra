import { registerPlugin } from '@capacitor/core'

export interface BankCaptureStatus {
  hasPermission: boolean
  unrestrictedBattery: boolean
  configured: boolean
  /** The API rejected the device key: the payments wait on the phone until the user logs in again. */
  needsLogin: boolean
  /** Payments captured and not yet accepted by the API. */
  pending: number
  /** Epoch ms, 0 = never. */
  lastCapturedAt: number
  lastSentAt: number
}

export interface BankCaptureConfig {
  userId: string
  apiBaseUrl: string
  deviceIdentifier: string
  webhookSecretKey: string
  /** Only notices from these Android packages are read; the rest never leave the phone. */
  bankPackages: string[]
}

interface BankCapturePlugin {
  configure(config: BankCaptureConfig): Promise<void>
  /** Stops reading and forgets the key. Queued payments wait for the same user; another user's login erases them. */
  stop(): Promise<void>
  getStatus(): Promise<BankCaptureStatus>
  openPermissionSettings(): Promise<void>
  openAppSettings(): Promise<void>
}

/** Android only: check `isNative` first. Implemented in android/…/capture/BankCapturePlugin.kt. */
export const bankCapture = registerPlugin<BankCapturePlugin>('BankCapture')
