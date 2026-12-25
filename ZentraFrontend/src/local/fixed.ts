import { getPeriod, keyOf, openPeriod, paymentOf, today, watchingBudgets } from './budget'
import { RuleError, daysInMonth, found, monthKey, newId, requireAmount, requireInt, requireText, sum } from './core'
import type { FixedExpense, Tx } from './db'
import { register } from './money'

type Body = Record<string, unknown>
const get = (tx: Tx, id: unknown) => found(tx.get('fixedExpenses', String(id)), 'El gasto fijo no existe.')
const thisMonth = (tx: Tx) => { const [year, month] = today(tx).split('-').map(Number); return openPeriod(tx, year, month) }

/** The 31st becomes the last day of shorter months. */
export const dueDateIn = (f: FixedExpense, year: number, month: number) => `${monthKey(year, month)}-${String(Math.min(f.dueDay, daysInMonth(year, month))).padStart(2, '0')}`

function view(tx: Tx, f: FixedExpense) {
  const period = thisMonth(tx), category = tx.get('categories', f.categoryId)
  const payment = paymentOf(tx, f, period.id), dueDate = dueDateIn(f, period.year, period.month)
  return {
    id: f.id, name: f.name, amount: f.amount, dueDay: f.dueDay, dueDate, categoryId: f.categoryId, categoryName: category?.name ?? '', colorHex: category?.colorHex, iconName: category?.iconName,
    status: payment ? 'PAID' : f.skipped.includes(keyOf(period)) ? 'SKIPPED' : dueDate < today(tx) ? 'OVERDUE' : 'PENDING', paidAmount: payment?.amount ?? null, transactionId: payment?.id ?? null,
  }
}
export function listFixed(tx: Tx) {
  const items = tx.list('fixedExpenses').map((f) => view(tx, f)).sort((a, b) => a.dueDay - b.dueDay || a.name.localeCompare(b.name, 'es'))
  const pending = items.filter((i) => i.status === 'PENDING' || i.status === 'OVERDUE')
  return { items, monthlyTotal: sum(items, (i) => i.amount), pendingTotal: sum(pending, (i) => i.amount), pendingCount: pending.length }
}

export function saveFixed(tx: Tx, body: Body, id?: string) {
  const old = id ? get(tx, id) : undefined
  const key = keyOf(thisMonth(tx))
  const skipped = (old?.skipped ?? []).filter((m) => m !== key)
  if (body.skipThisMonth ?? old?.skipped.includes(key)) skipped.push(key)
  return watchingBudgets(tx, () => view(tx, tx.put('fixedExpenses', {
    id: old?.id ?? newId(), createdAt: old?.createdAt ?? tx.now.toISOString(), skipped, name: requireText(body.name, 'El nombre', 80), amount: requireAmount(body.amount, 'El monto'),
    dueDay: requireInt(body.dueDay, 'El día', 1, 31), categoryId: found(tx.get('categories', String(body.categoryId)), 'Elige el sobre del gasto.').id,
  })))
}
/** What was already paid stays in the movements. */
export function removeFixed(tx: Tx, id: string) {
  get(tx, id)
  for (const t of tx.list('transactions', (row) => row.fixedExpenseId === id)) tx.put('transactions', { ...t, fixedExpenseId: null })
  tx.remove('fixedExpenses', id)
}
export function payFixed(tx: Tx, id: string, body: Body) {
  const f = get(tx, id), period = thisMonth(tx)
  if (paymentOf(tx, f, period.id)) throw new RuleError('Este gasto ya está pagado este mes.', 409)
  const amount = requireAmount(body.amount ?? f.amount, 'El monto')
  register(tx, { monthlyPeriodId: period.id, financialAccountId: body.financialAccountId, description: f.name, totalAmount: amount, isInflow: false, categorySplits: [{ categoryId: f.categoryId, allocatedAmount: amount }], fixedExpenseId: f.id })
  tx.put('fixedExpenses', { ...f, skipped: f.skipped.filter((m) => m !== keyOf(period)) })
  return view(tx, get(tx, id))
}
/** The movement was not this payment: the expense goes back to pending. */
export function unlinkFixed(tx: Tx, id: string) {
  const f = get(tx, id), payment = paymentOf(tx, f, getPeriod(tx, thisMonth(tx).id).id)
  if (payment) tx.put('transactions', { ...payment, fixedExpenseId: null })
  tx.put('fixedExpenses', { ...f, skipped: f.skipped.filter((m) => m !== keyOf(thisMonth(tx))) })
}
