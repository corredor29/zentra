import type { Tx, TxGroup } from '../types'

const BOGOTA = 'America/Bogota'
const dayKey = (iso: string) => new Intl.DateTimeFormat('en-CA', { timeZone: BOGOTA }).format(new Date(iso))

export function groupByDay(items: Tx[]): TxGroup[] {
  const map = new Map<string, Tx[]>()
  for (const tx of [...items].sort((a, b) => b.date.localeCompare(a.date))) {
    const k = dayKey(tx.date)
    map.set(k, [...(map.get(k) ?? []), tx])
  }
  return [...map.entries()].map(([date, txs]) => ({ date, items: txs }))
}

export function dayLabel(dateKey: string, now = new Date()): string {
  const today = dayKey(now.toISOString())
  const y = new Date(now.getTime() - 86_400_000)
  const yesterday = dayKey(y.toISOString())
  const d = new Date(`${dateKey}T12:00:00`)
  const dm = new Intl.DateTimeFormat('es-CO', { day: 'numeric', month: 'short' }).format(d).replace('.', '')
  if (dateKey === today) return `Hoy · ${dm}`
  if (dateKey === yesterday) return `Ayer · ${dm}`
  const wd = new Intl.DateTimeFormat('es-CO', { weekday: 'long' }).format(d)
  return `${wd.charAt(0).toUpperCase()}${wd.slice(1)} · ${dm}`
}

export function relativeTime(iso: string, now = new Date()): string {
  const k = dayKey(iso)
  const time = new Intl.DateTimeFormat('es-CO', { hour: 'numeric', minute: '2-digit', timeZone: BOGOTA }).format(new Date(iso))
  if (k === dayKey(now.toISOString())) return `Hoy ${time}`
  if (k === dayKey(new Date(now.getTime() - 86_400_000).toISOString())) return `Ayer ${time}`
  return `${new Intl.DateTimeFormat('es-CO', { day: 'numeric', month: 'short', timeZone: BOGOTA }).format(new Date(iso))} ${time}`
}
