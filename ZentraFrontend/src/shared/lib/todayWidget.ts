import { registerPlugin } from '@capacitor/core'

/** Implemented in android/…/widget/TodayWidgetPlugin.kt. */
export const todayWidget = registerPlugin<{ update(options: { days: { day: string; amount: number }[] }): Promise<void> }>('TodayWidget')
