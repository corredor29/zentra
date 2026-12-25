import { RuleError } from './core'
import type { Db } from './db'

/** 2: fixed expenses and loans. An older app must refuse the file instead of losing them. */
const VERSION = 2

export interface Backup { createdAt: string; data: Record<string, { id: string }[]> }

async function checksum(data: unknown): Promise<string> {
  const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(JSON.stringify(data)))
  return [...new Uint8Array(hash)].map((b) => b.toString(16).padStart(2, '0')).join('')
}

export async function createBackup(db: Db, now = new Date()): Promise<string> {
  const data = db.export()
  return JSON.stringify({ app: 'zentra', version: VERSION, createdAt: now.toISOString(), checksum: await checksum(data), data })
}

/** The checksum proves the file is complete and untouched: a bad copy must never replace good data. */
export async function parseBackup(text: string): Promise<Backup> {
  const damaged = () => new RuleError('Este archivo no es una copia de Zentra o está dañado.')
  let file: (Backup & { app: string; version: number; checksum: string }) | null
  try { file = JSON.parse(text) } catch { throw damaged() }
  if (file?.app !== 'zentra') throw damaged()
  if (file.version > VERSION) throw new RuleError('Esta copia es de una versión más nueva. Actualiza Zentra para usarla.')
  if (!file.data || file.checksum !== await checksum(file.data)) throw damaged()
  return { createdAt: file.createdAt, data: file.data }
}
