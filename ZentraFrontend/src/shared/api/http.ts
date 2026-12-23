import { RuleError } from '@/local/core'
import type { Db, LocalEvent } from '@/local/db'
import { openDb } from '@/local/storage'
import { handle } from '@/local/router'
import { createEmitter } from '@/shared/lib/emitter'
import { invalidate } from './invalidation'

/** Rejection of a request: `message` is ready to be shown to the user. */
export { RuleError as ApiError }

/** Alerts produced by the engine: shown as banners by LocalEventsProvider. */
export const localEvents = createEmitter<LocalEvent>()

let opening: Promise<Db> | null = null
export function getDb(): Promise<Db> {
  opening ??= openDb().catch((e) => { opening = null; throw e })
  return opening
}

export function publish({ events, changed }: { events: LocalEvent[]; changed: boolean }) {
  if (changed) invalidate('dashboard', 'budgets', 'transactions', 'pending', 'week')
  events.forEach((e) => localEvents.emit(e))
}

async function request<T>(method: string, path: string, body?: unknown): Promise<T> {
  const outcome = await handle(await getDb(), method, path, body)
  if (method !== 'GET') publish(outcome)
  // A copy: a screen must never be able to touch the stored rows.
  return (outcome.result === undefined ? undefined : structuredClone(outcome.result)) as T
}

export const api = {
  get: <T>(path: string) => request<T>('GET', path),
  post: <T>(path: string, body?: unknown) => request<T>('POST', path, body),
  put: <T>(path: string, body?: unknown) => request<T>('PUT', path, body),
  patch: <T>(path: string, body?: unknown) => request<T>('PATCH', path, body),
  delete: <T>(path: string) => request<T>('DELETE', path),
}
