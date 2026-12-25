import { getPeriod, isCurrentMonth, keyOf, periodBudgets, today } from './budget'
import { addMonths, dayOf, sum } from './core'
import type { Transaction, Tx } from './db'

const nameOf = (tx: Tx, t: Transaction) => t.receipt?.recipient ?? tx.get('merchants', t.merchantId)?.name ?? null

/** Where the money of a month went, next to the month before. While the month runs, the earlier one is cut at the same day. */
export function report(tx: Tx, periodId: string) {
  const period = getPeriod(tx, periodId)
  const isPartial = isCurrentMonth(tx, period)
  const previousKey = addMonths(`${keyOf(period)}-01`, -1).slice(0, 7)
  const previous = tx.list('periods', (p) => keyOf(p) === previousKey)[0]
  const cut = isPartial ? Number(today(tx).slice(8)) : 31

  const outflows = (id: string | undefined, untilDay = 31) => tx.list('transactions', (t) => t.periodId === id && !t.isInflow && Number(dayOf(t.occurredAt).slice(8)) <= untilDay)
  const rows = outflows(period.id), before = outflows(previous?.id, cut)
  // Paying a debt or saving is not spending: each one has its own total.
  const isSpending = (t: Transaction) => t.splits.length > 0 || (!t.installmentId && !t.goalId)
  const spentBy = (list: Transaction[], categoryId: string) => sum(list.flatMap((t) => t.splits).filter((s) => s.categoryId === categoryId), (s) => s.amount)

  const limits = new Map(periodBudgets(tx, period.id).map((b) => [b.categoryId, b.effectiveLimit]))
  const categories = tx.list('categories').map((c) => ({
    categoryId: c.id, name: c.name, colorHex: c.colorHex, iconName: c.iconName, spent: spentBy(rows, c.id), previousSpent: spentBy(before, c.id), limit: limits.get(c.id) ?? null,
  })).filter((c) => c.spent || c.previousSpent).sort((a, b) => b.spent - a.spent || b.previousSpent - a.previousSpent)

  const people = new Map<string, { name: string; total: number; count: number }>()
  for (const t of rows.filter(isSpending)) {
    const name = nameOf(tx, t)
    if (!name) continue
    const p = people.get(name.toLowerCase()) ?? { name, total: 0, count: 0 }
    people.set(name.toLowerCase(), { ...p, total: sum([p.total, t.amount], (n) => n), count: p.count + 1 })
  }
  const incomes = tx.list('incomes', (i) => i.periodId === period.id)
  return {
    periodId: period.id, year: period.year, month: period.month, isPartial, untilDay: isPartial ? cut : null,
    spent: sum(rows.filter(isSpending), (t) => t.amount), previousSpent: before.length ? sum(before.filter(isSpending), (t) => t.amount) : null,
    debtPaid: sum(rows.filter((t) => t.installmentId && !isSpending(t)), (t) => t.amount), saved: sum(rows.filter((t) => t.goalId && !isSpending(t)), (t) => t.amount),
    expectedIncome: sum(incomes, (i) => i.expectedAmount), receivedIncome: sum(incomes.filter((i) => i.isConfirmed), (i) => i.expectedAmount),
    categories, people: [...people.values()].sort((a, b) => b.total - a.total),
    movements: rows.sort((a, b) => a.occurredAt.localeCompare(b.occurredAt)).map((t) => ({
      occurredAt: t.occurredAt, description: nameOf(tx, t) ?? t.description, reason: t.receipt?.reason ?? '', amount: t.amount, account: tx.get('accounts', t.accountId)?.name ?? '',
      category: t.splits.map((s) => tx.get('categories', s.categoryId)?.name ?? '').join(', ') || (t.installmentId ? 'Cuota de deuda' : t.goalId ? 'Ahorro para meta' : 'Sin sobre'),
    })),
  }
}
export type MonthReport = ReturnType<typeof report>
