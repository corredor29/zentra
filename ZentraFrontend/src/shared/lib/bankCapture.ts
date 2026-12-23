import { registerPlugin, type PluginListenerHandle } from '@capacitor/core'

export interface BankCaptureStatus {
  hasPermission: boolean
  unrestrictedBattery: boolean
  /** Epoch ms, 0 = never. */
  lastCapturedAt: number
}

export interface CapturedNotice { id: string; bankPackage: string; text: string; occurredAt: number }

interface BankCapturePlugin {
  /** Only notices from these Android packages are read; the rest are discarded on the spot. */
  configure(config: { bankPackages: string[] }): Promise<void>
  /** Notices read and not yet filed, oldest first. */
  pending(): Promise<{ notices: CapturedNotice[] }>
  markDelivered(options: { id: string }): Promise<void>
  getStatus(): Promise<BankCaptureStatus>
  openPermissionSettings(): Promise<void>
  openAppSettings(): Promise<void>
  /** A notice arrived while the app is open. */
  addListener(event: 'captured', listener: () => void): Promise<PluginListenerHandle>
}

/** Android only: check `isNative` first. Implemented in android/…/capture/BankCapturePlugin.kt. */
export const bankCapture = registerPlugin<BankCapturePlugin>('BankCapture')
