import { localStore } from '@/local/storage'
import { isNative } from './platform'

const toBase64 = (bytes: Uint8Array) => { let s = ''; for (let k = 0; k < bytes.length; k += 0x8000) s += String.fromCharCode(...bytes.subarray(k, k + 0x8000)); return btoa(s) }

/** Asks where to save, then writes. Resolves false when the user goes back. */
export async function saveFile(name: string, mime: string, create: () => Uint8Array): Promise<boolean> {
  if (!isNative) {
    const url = URL.createObjectURL(new Blob([create() as BlobPart], { type: mime }))
    Object.assign(document.createElement('a'), { href: url, download: name }).click()
    URL.revokeObjectURL(url)
    return true
  }
  try {
    const { uri } = await localStore.pickBackupTarget({ name, mime })
    await localStore.writeBackup({ uri, base64: toBase64(create()) })
    return true
  } catch (e) {
    if ((e as { code?: string } | null)?.code === 'CANCELLED') return false
    throw e
  }
}
