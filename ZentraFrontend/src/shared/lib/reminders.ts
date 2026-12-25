import { LocalNotifications } from '@capacitor/local-notifications'
import { DEFAULT_REMINDERS, reminders, type ReminderSettings } from '@/local/reminders'
import { getDb } from '@/shared/api/http'

const KEY = 'zentra-reminders', CHANNEL = 'reminders'
export const LAST_BACKUP_KEY = 'zentra-last-backup'
export type ReminderPrefs = ReminderSettings & { on: boolean }

export const loadReminderPrefs = (): ReminderPrefs => ({ on: false, ...DEFAULT_REMINDERS, ...JSON.parse(localStorage.getItem(KEY) ?? '{}') as Partial<ReminderPrefs> })

export async function saveReminderPrefs(prefs: ReminderPrefs) {
  localStorage.setItem(KEY, JSON.stringify(prefs))
  await scheduleReminders()
}

/** Resolves false when the user does not let Zentra send notifications. */
export const allowReminders = async () => (await LocalNotifications.requestPermissions()).display === 'granted'
export const canRemind = async () => (await LocalNotifications.checkPermissions()).display === 'granted'

let queue: Promise<unknown> = Promise.resolve()
/** Replaces every scheduled notification with what the data says now. One run at a time. */
export function scheduleReminders() {
  const run = queue.then(async () => {
    const prefs = loadReminderPrefs()
    const { notifications: old } = await LocalNotifications.getPending()
    if (old.length) await LocalNotifications.cancel({ notifications: old.map(({ id }) => ({ id })) })
    if (!prefs.on || !(await canRemind())) return
    const { result: next } = await (await getDb()).run((tx) => reminders(tx, prefs, localStorage.getItem(LAST_BACKUP_KEY)))
    if (!next.length) return
    await LocalNotifications.createChannel({ id: CHANNEL, name: 'Recordatorios', importance: 3 })
    await LocalNotifications.schedule({
      notifications: next.map((r) => ({ id: r.id, title: r.title, body: r.body, channelId: CHANNEL, isExactNotification: false, schedule: { at: new Date(r.at), allowWhileIdle: true }, extra: { path: r.path } })),
    })
  })
  queue = run.catch(() => undefined)
  return run
}
