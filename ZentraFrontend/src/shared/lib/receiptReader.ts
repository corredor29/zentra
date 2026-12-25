import { registerPlugin, type PluginListenerHandle } from '@capacitor/core'

/** A line of text and where it sits in the picture, in pixels. */
export interface ReceiptLine { text: string; left: number; top: number; bottom: number }

interface ReceiptReaderPlugin {
  /** Opens the photo picker. `lines` is missing when the user closes it without choosing. */
  pick(): Promise<{ lines?: ReceiptLine[] | null }>
  /** The receipt another app shared with Zentra, handed over once. */
  takeShared(): Promise<{ lines?: ReceiptLine[] | null }>
  addListener(event: 'shared', listener: () => void): Promise<PluginListenerHandle>
}

/** Android only: check `isNative` first. Implemented in android/…/receipt/ReceiptReaderPlugin.kt. */
export const receiptReader = registerPlugin<ReceiptReaderPlugin>('ReceiptReader')
