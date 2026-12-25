import { useEffect, useRef } from 'react'
import { widgetDays } from '@/local/reminders'
import { getDb } from '@/shared/api/http'
import { useInvalidation } from '@/shared/api/invalidation'
import { isNative } from '@/shared/lib/platform'
import { scheduleReminders } from '@/shared/lib/reminders'
import { todayWidget } from '@/shared/lib/todayWidget'

/** Keeps the widget and the scheduled reminders equal to the data. */
export function usePhoneSync() {
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const sync = (delay: number) => {
    if (!isNative) return
    clearTimeout(timer.current)
    timer.current = setTimeout(() => {
      void getDb().then((db) => db.run(widgetDays)).then(({ result }) => todayWidget.update({ days: result })).catch(() => undefined)
      void scheduleReminders().catch(() => undefined)
    }, delay)
  }
  const syncRef = useRef(sync)
  useEffect(() => { syncRef.current(0) }, [])
  useInvalidation(['dashboard'], () => sync(400))
}
