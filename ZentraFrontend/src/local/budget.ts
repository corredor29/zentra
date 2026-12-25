import {
  CATEGORY_GROUPS, DEFAULT_CATEGORIES, RuleError, addMonths, dayOf, daysInMonth, found, mondayOf, monthKey, newId, requireAmount, requireInt, requireText, round2, sum,
} from './core'
import type { Budget, FixedExpense, Goal, Period, Transaction, Tx } from './db'

type Body = Record<string, unknown>

// ---- Periods ----
export const today = (tx: Tx) => dayOf(tx.now)
export const keyOf = (p: Period) => monthKey(p.year, p.month)
export const isCurrentMonth = (tx: Tx, p: Period) => today(tx).startsWith(keyOf(p))
export const periodOfDay = (tx: Tx, day: string) => tx.list('periods', (p) => day.startsWith(keyOf(p)))[0]

/** The month opens by itself the first time anything needs it. */
export function openPeriod(tx: Tx, year: number, month: number, dailyMaxWorkMinutes = 480): Period {
  requireInt(month, 'El mes', 1, 12)
  return tx.list('periods', (p) => p.year === year && p.month === month)[0]
    ?? tx.put('periods', { id: newId(), year, month, dailyMaxWorkMinutes })
}
export const getPeriod = (tx: Tx, id: unknown) => found(tx.get('periods', String(id)), 'El periodo mensual no existe.')

/** Months with something in them, newest first. The current one is always there. */
export const listPeriods = (tx: Tx) =>
  tx.list('periods', (p) => isCurrentMonth(tx, p) || !!tx.list('transactions', (t) => t.periodId === p.id).length || !!tx.list('budgets', (b) => b.periodId === p.id).length)
    .sort((a, b) => keyOf(b).localeCompare(keyOf(a))).map((p) => ({ id: p.id, year: p.year, month: p.month }))

// ---- A new month from the previous one ----
/** The latest earlier month with envelopes. */
const copySourceOf = (tx: Tx, period: Period) =>
  tx.list('periods', (p) => keyOf(p) < keyOf(period) && !!tx.list('budgets', (b) => b.periodId === p.id).length).sort((a, b) => keyOf(b).localeCompare(keyOf(a)))[0]

export function copySource(tx: Tx, periodId: string) {
  const from = copySourceOf(tx, getPeriod(tx, periodId))
  if (!from) return null
  const budgets = tx.list('budgets', (b) => b.periodId === from.id)
  return { year: from.year, month: from.month, envelopes: budgets.length, totalAssigned: sum(budgets, (b) => b.limit), incomes: tx.list('incomes', (i) => i.periodId === from.id).length }
}

/** Envelopes and incomes the month does not have yet. What was moved between envelopes stays in its month. */
export function copyMonth(tx: Tx, body: Body) {
  const period = getPeriod(tx, body.monthlyPeriodId)
  const from = found(copySourceOf(tx, period), 'No hay un mes anterior para copiar.')
  const has = new Set(tx.list('budgets', (b) => b.periodId === period.id).map((b) => b.categoryId))
  for (const b of tx.list('budgets', (row) => row.periodId === from.id && !has.has(row.categoryId))) tx.put('budgets', { ...b, id: newId(), periodId: period.id })
  const same = new Set(tx.list('incomes', (i) => i.periodId === period.id).map((i) => i.sourceName.toLowerCase()))
  for (const i of tx.list('incomes', (row) => row.periodId === from.id && !same.has(row.sourceName.toLowerCase()))) tx.put('incomes', { ...i, id: newId(), periodId: period.id, isConfirmed: false })
  return dashboard(tx, period)
}

// ---- Categories ----
export function listCategories(tx: Tx) {
  if (!tx.list('categories').length) {
    for (const [categoryGroupId, name, colorHex, iconName] of DEFAULT_CATEGORIES) tx.put('categories', { id: newId(), categoryGroupId, name, colorHex, iconName })
  }
  return tx.list('categories').sort((a, b) => a.name.localeCompare(b.name, 'es'))
}
export function createCategory(tx: Tx, body: Body) {
  const name = requireText(body.name, 'El nombre', 80)
  if (tx.list('categories', (c) => c.name.toLowerCase() === name.toLowerCase()).length) throw new RuleError(`Ya existe una categoría con el nombre '${name}'.`)
  found(CATEGORY_GROUPS.find((g) => g.id === body.categoryGroupId), 'El grupo de categoría no existe.')
  return tx.put('categories', { id: newId(), categoryGroupId: String(body.categoryGroupId), name, colorHex: String(body.colorHex ?? '#3B82F6'), iconName: String(body.iconName ?? 'tag') })
}

export function updateCategory(tx: Tx, id: string, body: Body) {
  const row = found(tx.get('categories', id), 'La categoría no existe.')
  const name = requireText(body.name, 'El nombre', 80)
  if (tx.list('categories', (c) => c.id !== id && c.name.toLowerCase() === name.toLowerCase()).length) throw new RuleError(`Ya existe una categoría con el nombre '${name}'.`)
  const group = found(CATEGORY_GROUPS.find((g) => g.id === body.categoryGroupId), 'El grupo de categoría no existe.')
  return tx.put('categories', { ...row, name, categoryGroupId: group.id, colorHex: String(body.colorHex ?? row.colorHex), iconName: String(body.iconName ?? row.iconName) })
}
export function removeCategory(tx: Tx, id: string) {
  const row = found(tx.get('categories', id), 'La categoría no existe.')
  const used = tx.list('transactions', (t) => t.splits.some((s) => s.categoryId === id)).length || tx.list('budgets', (b) => b.categoryId === id).length
    || tx.list('activities', (a) => a.cost?.categoryId === id).length || tx.list('fixedExpenses', (f) => f.categoryId === id).length
  if (used) throw new RuleError(`'${row.name}' tiene gastos, sobres o actividades: no se puede eliminar. Puedes cambiarle el nombre.`, 409)
  for (const m of tx.list('merchants', (x) => x.defaultCategoryId === id)) tx.put('merchants', { ...m, defaultCategoryId: null })
  tx.remove('categories', id)
}

// ---- Fixed expenses: what is still to be paid this month ----
export const paymentOf = (tx: Tx, f: FixedExpense, periodId: string) => tx.list('transactions', (t) => t.fixedExpenseId === f.id && t.periodId === periodId)[0]
export const unpaidFixed = (tx: Tx, period: Period, categoryId?: string) => (isCurrentMonth(tx, period)
  ? tx.list('fixedExpenses', (f) => (!categoryId || f.categoryId === categoryId) && !f.skipped.includes(keyOf(period)) && !paymentOf(tx, f, period.id))
  : [])
const setAside = (tx: Tx, period: Period, categoryId?: string) => sum(unpaidFixed(tx, period, categoryId), (f) => f.amount)

// ---- Category budgets ----
const netReallocated = (tx: Tx, budgetId: string) =>
  sum(tx.list('reallocations', (r) => r.toBudgetId === budgetId), (r) => r.amount) - sum(tx.list('reallocations', (r) => r.fromBudgetId === budgetId), (r) => r.amount)

const spentIn = (tx: Tx, periodId: string, categoryId: string) =>
  sum(tx.list('transactions', (t) => t.periodId === periodId && !t.isInflow).flatMap((t) => t.splits).filter((s) => s.categoryId === categoryId), (s) => s.amount)

/** Money of unfinished activities scheduled in the current week. */
const reservedThisWeek = (tx: Tx, categoryId?: string) => {
  const monday = mondayOf(today(tx))
  return sum(
    tx.list('activities', (a) => !a.isCompleted && !!a.cost && !a.cost.transactionId && a.schedule?.monday === monday && (!categoryId || a.cost.categoryId === categoryId)),
    (a) => a.cost!.amount,
  )
}

export function budgetStatus(tx: Tx, budget: Budget) {
  const category = tx.get('categories', budget.categoryId)
  const period = getPeriod(tx, budget.periodId)
  const net = round2(netReallocated(tx, budget.id))
  const effectiveLimit = Math.max(0, round2(budget.limit + net))
  const spentAmount = spentIn(tx, budget.periodId, budget.categoryId)
  const committed = isCurrentMonth(tx, period) ? reservedThisWeek(tx, budget.categoryId) : 0
  const consumed = round2(spentAmount + committed)
  // Not consumed yet, so it does not turn the envelope red, but it is not free to spend either.
  const reservedForFixedExpenses = setAside(tx, period, budget.categoryId)
  const consumedPercentage = effectiveLimit > 0 ? round2((consumed / effectiveLimit) * 100) : consumed > 0 ? 100 : 0
  return {
    categoryBudgetId: budget.id, categoryId: budget.categoryId, categoryName: category?.name ?? '', colorHex: category?.colorHex ?? '#3B82F6', iconName: category?.iconName ?? 'tag',
    initialAssignedLimit: budget.limit, netReallocatedAmount: net, effectiveLimit, spentAmount, committedInPlannerAmount: committed, reservedForFixedExpenses,
    availableAmount: round2(effectiveLimit - consumed - reservedForFixedExpenses), consumedPercentage, alertThresholdPercent: budget.alertThresholdPercent,
    semaphoreStatus: consumedPercentage >= 100 ? 'RED' : consumedPercentage >= budget.alertThresholdPercent ? 'YELLOW' : 'GREEN',
  }
}
export const periodBudgets = (tx: Tx, periodId: string) => tx.list('budgets', (b) => b.periodId === periodId).map((b) => budgetStatus(tx, b))
export const getBudget = (tx: Tx, id: unknown) => found(tx.get('budgets', String(id)), 'El presupuesto no existe.')

export function upsertBudget(tx: Tx, body: Body) {
  const period = getPeriod(tx, body.monthlyPeriodId)
  const category = found(tx.get('categories', String(body.categoryId)), 'La categoría no existe.')
  const existing = tx.list('budgets', (b) => b.periodId === period.id && b.categoryId === category.id)[0]
  return budgetStatus(tx, tx.put('budgets', {
    id: existing?.id ?? newId(), periodId: period.id, categoryId: category.id,
    limit: requireAmount(body.initialAssignedLimit, 'El límite', 0), alertThresholdPercent: requireInt(body.alertThresholdPercent ?? 80, 'El umbral de alerta', 1, 100),
  }))
}

export function removeBudget(tx: Tx, id: string) {
  const budget = getBudget(tx, id)
  const status = budgetStatus(tx, budget)
  if (status.spentAmount || status.committedInPlannerAmount || status.reservedForFixedExpenses || tx.list('reallocations', (r) => r.fromBudgetId === id || r.toBudgetId === id).length) {
    throw new RuleError(`El sobre '${status.categoryName}' ya tiene movimientos este mes: no se puede quitar.`, 409)
  }
  tx.remove('budgets', id)
}

/** The planner's reservations do not count: when an activity is completed its own reservation becomes the expense. */
export function findOverdraft(tx: Tx, periodId: string, categoryId: string, amount: number): RuleError | null {
  const budget = tx.list('budgets', (b) => b.periodId === periodId && b.categoryId === categoryId)[0]
  if (!budget) return null
  const excess = round2(spentIn(tx, periodId, categoryId) + amount - Math.max(0, budget.limit + netReallocated(tx, budget.id)))
  if (excess <= 0) return null
  const name = tx.get('categories', categoryId)?.name ?? ''
  return new RuleError(
    `El gasto supera el presupuesto de '${name}' en $${excess.toLocaleString('es-CO', { maximumFractionDigits: 0 })}. Reasigna saldo desde otra categoría para cubrirlo.`,
    409, 'BUDGET_OVERDRAFT', { categoryBudgetId: budget.id, excess },
  )
}

const SEVERITY: Record<string, number> = { GREEN: 0, YELLOW: 1, RED: 2 }

/** Runs `change` and warns once when a category's traffic light gets worse, not on every expense. */
export function watchingBudgets<T>(tx: Tx, change: () => T): T {
  const levels = () => tx.list('budgets', (b) => isCurrentMonth(tx, getPeriod(tx, b.periodId))).map((b) => budgetStatus(tx, b))
  const before = new Map(levels().map((s) => [s.categoryBudgetId, s.semaphoreStatus]))
  const result = change()
  for (const status of levels()) {
    const previous = before.get(status.categoryBudgetId)
    if (!previous || SEVERITY[status.semaphoreStatus] <= SEVERITY[previous]) continue
    addNotice(tx, 'BUDGET_THRESHOLD_ALERT', `Alerta de presupuesto: ${status.categoryName}`, `Ya consumiste el ${status.consumedPercentage.toLocaleString('es-CO')}% del presupuesto de ${status.categoryName}.`)
    tx.emit('BudgetThresholdAlert', status)
  }
  return result
}

export const addNotice = (tx: Tx, type: string, title: string, message: string) =>
  tx.put('notices', { id: newId(), type, title, message, createdAt: tx.now.toISOString() })

export function reallocate(tx: Tx, body: Body) {
  const from = getBudget(tx, body.fromCategoryBudgetId), to = getBudget(tx, body.toCategoryBudgetId)
  const amount = requireAmount(body.movedAmount, 'El monto')
  if (from.id === to.id) throw new RuleError('Elige dos categorías distintas.')
  if (from.periodId !== to.periodId) throw new RuleError('Solo se puede reasignar dentro del mismo mes.')
  const status = budgetStatus(tx, from)
  if (status.availableAmount < amount) throw new RuleError(`Fondos insuficientes en '${status.categoryName}'.`)
  return watchingBudgets(tx, () => tx.put('reallocations', {
    id: newId(), periodId: from.periodId, fromBudgetId: from.id, toBudgetId: to.id, amount, reason: requireText(body.reason ?? 'Reasignación', 'El motivo', 150), at: tx.now.toISOString(),
  }))
}

// ---- Incomes ----
export function addIncome(tx: Tx, body: Body) {
  const period = getPeriod(tx, body.monthlyPeriodId)
  return tx.put('incomes', {
    id: newId(), periodId: period.id, accountId: found(tx.get('accounts', String(body.targetAccountId)), 'La cuenta destino no existe.').id,
    sourceName: requireText(body.sourceName, 'La fuente', 100), expectedAmount: requireAmount(body.expectedAmount, 'El monto'), expectedDay: requireInt(body.expectedDay, 'El día', 1, 31), isConfirmed: false,
  })
}

export function updateIncome(tx: Tx, id: string, body: Body) {
  const row = found(tx.get('incomes', id), 'El ingreso no existe.')
  return tx.put('incomes', {
    ...row, sourceName: requireText(body.sourceName, 'La fuente', 100), expectedAmount: requireAmount(body.expectedAmount, 'El monto'), expectedDay: requireInt(body.expectedDay ?? row.expectedDay, 'El día', 1, 31),
  })
}

// ---- Daily limit ----
/** Goal deposits and installment payments without a category have their own line in the base-zero equation. */
const isVariable = (t: Transaction) => !t.isInflow && (t.splits.length > 0 || (!t.installmentId && !t.goalId))

export function dailyStatus(tx: Tx, period: Period) {
  const date = today(tx)
  const current = isCurrentMonth(tx, period)
  const outflows = tx.list('transactions', (t) => t.periodId === period.id && isVariable(t))
  const pending = tx.list('captures', (c) => !c.transactionId && dayOf(c.capturedAt).startsWith(keyOf(period)))
  // Paying the rent is not today's spending: that money was already set aside.
  const spentToday = round2(sum(outflows.filter((t) => !t.fixedExpenseId && dayOf(t.occurredAt) === date), (t) => t.amount) + sum(pending.filter((c) => dayOf(c.capturedAt) === date), (c) => c.amount))
  const spentTotal = round2(sum(outflows, (t) => t.amount) + sum(pending, (c) => c.amount))
  const committed = current ? reservedThisWeek(tx) : 0
  const reservedForFixedExpenses = setAside(tx, period)
  // Today's spending is left out so the limit does not move with every purchase; overspending lowers the next days.
  const atStartOfDay = round2(sum(periodBudgets(tx, period.id), (b) => b.effectiveLimit) - (spentTotal - spentToday) - committed - reservedForFixedExpenses)
  const total = daysInMonth(period.year, period.month)
  const remainingDaysInMonth = current ? total - Number(date.slice(8)) + 1 : date < `${keyOf(period)}-01` ? total : 0
  const safeToSpendToday = remainingDaysInMonth ? round2(Math.max(0, atStartOfDay) / remainingDaysInMonth) : 0
  return {
    monthlyPeriodId: period.id, date, safeToSpendToday, spentToday, remainingToday: round2(safeToSpendToday - spentToday), remainingDaysInMonth,
    totalVariableBudgetRemaining: round2(atStartOfDay - spentToday), totalCommittedInWeek: committed, reservedForFixedExpenses, pendingUnreconciledAmount: sum(pending, (c) => c.amount),
  }
}

/** Keeps the history of the month: one row per day, updated while the day lasts. */
export function saveSnapshot(tx: Tx) {
  const period = periodOfDay(tx, today(tx))
  if (!period) return
  const s = dailyStatus(tx, period)
  const row = { id: `${period.id}:${s.date}`, periodId: period.id, date: s.date, limit: s.safeToSpendToday, spent: s.spentToday, committed: s.totalCommittedInWeek }
  const previous = tx.get('snapshots', row.id)
  if (!previous || previous.limit !== row.limit || previous.spent !== row.spent || previous.committed !== row.committed) tx.put('snapshots', row)
}

// ---- Month dashboard ----
/** What was missing when the month began, spread until the desired date: saving more does not free money this month. */
function goalShare(tx: Tx, goal: Goal, period: Period): number {
  const start = `${keyOf(period)}-01`
  if (dayOf(goal.createdAt) >= addMonths(start, 1)) return 0
  const deposits = tx.list('transactions', (t) => t.goalId === goal.id)
  const missing = round2(goal.totalTargetCost - sum(deposits.filter((t) => dayOf(t.occurredAt) < start), (t) => t.amount))
  if (missing <= 0 || (goal.isAchieved && sum(deposits, (t) => t.amount) < goal.totalTargetCost)) return 0
  const [y, m] = goal.desiredPurchaseDate.split('-').map(Number)
  return round2(missing / Math.max(1, (y - period.year) * 12 + (m - period.month) + 1))
}

export function dashboard(tx: Tx, period: Period) {
  const categoryBudgets = periodBudgets(tx, period.id)
  const totalExpectedIncome = sum(tx.list('incomes', (i) => i.periodId === period.id), (i) => i.expectedAmount)
  const totalAssignedToBudgets = sum(categoryBudgets, (b) => b.effectiveLimit)
  const totalDebtInstallmentsThisMonth = sum(
    tx.list('debts').flatMap((d) => d.installments.filter((i) => (i.isPaid || !d.isSettled) && i.dueDate.startsWith(keyOf(period)))),
    (i) => i.principalPortion + i.interestPortion,
  )
  const totalSavingsGoalsThisMonth = sum(tx.list('goals'), (g) => goalShare(tx, g, period))
  return {
    periodId: period.id, year: period.year, month: period.month, totalExpectedIncome, totalAssignedToBudgets, totalDebtInstallmentsThisMonth, totalSavingsGoalsThisMonth,
    unassignedFreeCashFlow: round2(totalExpectedIncome - totalAssignedToBudgets - totalDebtInstallmentsThisMonth - totalSavingsGoalsThisMonth),
    dailyStatus: dailyStatus(tx, period), categoryBudgets,
  }
}

// ---- Purchase simulator ----
export function simulatePurchase(tx: Tx, body: Body) {
  const period = getPeriod(tx, body.monthlyPeriodId)
  const board = dashboard(tx, period)
  const price = requireAmount(body.targetAmount, 'El precio')
  const months = requireInt(body.desiredMonths, 'El número de cuotas', 1, 360)
  const rate = requireAmount(body.creditInterestRateMonthly ?? 0, 'El interés', 0) / 100
  const requiredMonthlySaving = round2(price / months)
  const free = Math.max(0, board.unassignedFreeCashFlow)
  const estimatedMonthlyInstallment = installmentFor(price, rate, months)

  let shortfall = round2(requiredMonthlySaving - free)
  const cuttable = new Set(CATEGORY_GROUPS.filter((g) => g.isCuttableInSimulator).map((g) => g.id))
  const candidates = board.categoryBudgets.filter((b) => b.availableAmount > 0 && cuttable.has(tx.get('categories', b.categoryId)?.categoryGroupId ?? '')).sort((a, b) => b.availableAmount - a.availableAmount)
  const suggestedCutsIfShort = []
  for (const b of candidates) {
    if (shortfall <= 0) break
    const suggestedCutAmount = Math.min(b.availableAmount, shortfall)
    suggestedCutsIfShort.push({ categoryBudgetId: b.categoryBudgetId, categoryId: b.categoryId, categoryName: b.categoryName, suggestedCutAmount })
    shortfall = round2(shortfall - suggestedCutAmount)
  }
  const debt = board.totalDebtInstallmentsThisMonth + estimatedMonthlyInstallment
  return {
    requiredMonthlySaving, isViableWithoutCuts: free >= requiredMonthlySaving, suggestedCutsIfShort, estimatedMonthlyInstallment,
    totalInterestPaidIfFinanced: Math.max(0, round2(estimatedMonthlyInstallment * months - price)),
    newDailySafeToSpendIfFinanced: Math.max(0, round2(board.dailyStatus.safeToSpendToday - estimatedMonthlyInstallment / Math.max(1, board.dailyStatus.remainingDaysInMonth))),
    exceedsHealthyDebtRatio: board.totalExpectedIncome > 0 && debt / board.totalExpectedIncome > 0.3,
  }
}

/** Fixed installment (French amortization). `rate` is a fraction. */
export function installmentFor(principal: number, rate: number, months: number): number {
  if (!rate) return round2(principal / months)
  const growth = (1 + rate) ** months
  return round2((principal * rate * growth) / (growth - 1))
}
