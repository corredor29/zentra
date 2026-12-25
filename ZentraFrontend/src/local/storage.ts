import { registerPlugin } from '@capacitor/core'
import { isNative } from '@/shared/lib/platform'
import { Db, type Change, type Storage } from './db'

type Row = { collection: string; id: string; json: string }

interface LocalStorePlugin {
  load(): Promise<{ rows: Row[] }>
  /** One SQLite transaction. */
  write(options: { changes: Change[] }): Promise<void>
  /** Lets the user choose where the file goes. Rejects with code CANCELLED when they go back. */
  pickBackupTarget(options: { name: string; mime?: string }): Promise<{ uri: string }>
  /** Text in `content` or bytes in `base64`. */
  writeBackup(options: { uri: string; content?: string; base64?: string }): Promise<void>
  readBackup(): Promise<{ content: string }>
}

/** Implemented in android/…/storage/LocalStorePlugin.kt. */
export const localStore = registerPlugin<LocalStorePlugin>('LocalStore')

const nativeStorage: Storage = {
  load: async () => (await localStore.load()).rows,
  write: (changes) => localStore.write({ changes }),
}

/** Development in the browser only. */
const KEY = 'zentra-dev-db'
const readAll = () => JSON.parse(localStorage.getItem(KEY) ?? '{}') as Record<string, Row>
const browserStorage: Storage = {
  load: async () => Object.values(readAll()),
  write: async (changes) => {
    const rows = readAll()
    for (const { collection, id, json } of changes) {
      if (json === null) delete rows[`${collection}/${id}`]
      else rows[`${collection}/${id}`] = { collection, id, json }
    }
    localStorage.setItem(KEY, JSON.stringify(rows))
  },
}

export const openDb = () => Db.open(isNative ? nativeStorage : browserStorage)
