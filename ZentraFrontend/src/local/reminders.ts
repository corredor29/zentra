import { dailyStatus, isCurrentMonth, periodBudgets, periodOfDay, today, unpaidFixed } from './budget'
import { addDays, addMonths, dayOf } from './core'
import type { Tx } from './db'
import { dueDateIn } from './fixed'
import { owedOf } from './loans'

export interface ReminderSettings { hour: number; fixed: boolean; installments: boolean; envelopes: boolean; loans: boolean; backup: boolean }
export const DEFAULT_REMINDERS: ReminderSettings = { hour: 9, fixed: true, installments: true, envelopes: true, loans: true, backup: true }
export interface Reminder { id: number; title: string; body: string; at: string; path: string }

const HORIZON_DAYS = 60, MAX = 50, BACKUP_EVERY_DAYS = 30
const list = new Intl.ListFormat('es', { type: 'conjunction' })

/** Everything worth a notification in the next weeks. No amounts: they can show on the lock screen. */
export function reminders(tx: Tx, settings: ReminderSettings, lastBackup: string | null): Reminder[] {
  const day0 = today(tx), out: Omit<Reminder, 'id'>[] = []
  const at = (day: string) => new Date(`${day}T${String(settings.hour).padStart(2, '0')}:00:00-05:00`)
  const add = (day: string, title: string, body: string, path: string) => {
    if (at(day) > tx.now && day <= addDays(day0, HORIZON_DAYS)) out.push({ title, body, path, at: at(day).toISOString() })
  }
  const due = (day: string, name: string, body: string, path: string) => {
    add(addDays(day, -2), `${name} vence en 2 días`, body, path)
    add(day, `${name} vence hoy`, body, path)
  }

  if (settings.fixed) {
    const current = periodOfDay(tx, day0)
    const pending = new Set(current ? unpaidFixed(tx, current).map((f) => f.id) : [])
    for (const f of tx.list('fixedExpenses')) for (const offset of [0, 1, 2]) {
      const [year, month] = addMonths(`${day0.slice(0, 7)}-01`, offset).split('-').map(Number)
      if (offset > 0 || !current || pending.has(f.id)) due(dueDateIn(f, year, month), f.name, 'Márcalo como pagado cuando lo pagues.', '/fixed')
    }
  }
  if (settings.installments) for (const d of tx.list('debts', (row) => !row.isSettled)) {
    for (const i of d.installments) if (!i.isPaid) due(i.dueDate, `Tu cuota de ${d.creditorName}`, `Cuota ${i.installmentNumber} de ${d.installments.length}.`, `/debts/${d.id}`)
  }
  if (settings.loans) for (const l of tx.list('loans', (row) => !!row.dueDate && owedOf(row) > 0)) add(l.dueDate!, `Hoy te paga ${l.person}`, 'Anota el pago cuando lo recibas.', '/loans')
  if (settings.envelopes) {
    const period = periodOfDay(tx, day0), tomorrow = addDays(day0, 1)
    const low = period && isCurrentMonth(tx, period) && tomorrow.startsWith(day0.slice(0, 7)) ? periodBudgets(tx, period.id).filter((b) => b.semaphoreStatus === 'YELLOW') : []
    if (low.length) add(tomorrow, low.length === 1 ? 'Un sobre está casi vacío' : `${low.length} sobres están casi vacíos`, `${list.format(low.map((b) => b.categoryName))}.`, '/budget')
  }
  if (settings.backup) {
    const since = lastBackup ?? tx.list('accounts').map((a) => a.createdAt).sort()[0]
    if (since) {
      let day = addDays(dayOf(since), BACKUP_EVERY_DAYS)
      // Already late: on Sundays, so opening the app every day does not keep pushing it away.
      if (day < day0 || at(day) <= tx.now) { day = day0; while (new Date(`${day}T00:00:00Z`).getUTCDay() !== 0 || at(day) <= tx.now) day = addDays(day, 1) }
      add(day, 'Guarda una copia de seguridad', lastBackup ? 'Han pasado más de 30 días desde la última.' : 'Si pierdes el teléfono, es la única forma de recuperar tus datos.', '/settings/backup')
    }
  }
  return out.sort((a, b) => a.at.localeCompare(b.at)).slice(0, MAX).map((r, k) => ({ id: k + 1, ...r }))
}

/** What the home-screen widget shows each day until the month ends, if nothing else is spent. */
export function widgetDays(tx: Tx): { day: string; amount: number }[] {
  const period = periodOfDay(tx, today(tx))
  if (!period || !periodBudgets(tx, period.id).length) return []
  const s = dailyStatus(tx, period)
  return Array.from({ length: s.remainingDaysInMonth }, (_, k) => ({
    day: addDays(s.date, k), amount: Math.round(k === 0 ? s.remainingToday : Math.max(0, s.totalVariableBudgetRemaining) / (s.remainingDaysInMonth - k)),
  }))
}
