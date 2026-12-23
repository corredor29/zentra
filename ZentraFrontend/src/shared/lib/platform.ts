import { Capacitor } from '@capacitor/core'

/** True inside the Android app, false in any browser. */
export const isNative = Capacitor.isNativePlatform()
