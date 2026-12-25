import {
  addIncome, budgetStatus, copyMonth, copySource, createCategory, dashboard, getBudget, getPeriod, listCategories, listPeriods, openPeriod, periodBudgets, reallocate, removeBudget, removeCategory, saveSnapshot,
  simulatePurchase, today, updateCategory, updateIncome, upsertBudget,
} from './budget'
import { ACCOUNT_TYPES, CATEGORY_GROUPS, DEBT_TYPES, INSTITUTIONS, RuleError, daysInMonth, found, newId, requireAmount, requireInt, requireText } from './core'
import type { Db, Tx } from './db'
import { listFixed, payFixed, removeFixed, saveFixed, unlinkFixed } from './fixed'
import { addLoanPayment, getLoan, listLoans, removeLoan, removeLoanPayment, saveLoan } from './loans'
import {
  accountView, createAccount, createDebt, createGoal, debtView, dismissCapture, goalView, knownPeople, listAccounts, payInstallment, pendingCaptures, reconcile, registerReceipt, register,
  removeAccount, removeTransaction, transactionView, updateAccount, updateMerchant, updateTransaction,
} from './money'
import { backlog, board, complete, createActivity, removeActivity, schedule, toBacklog } from './planner'
import { report } from './report'

type Handler = (tx: Tx, params: string[], body: Record<string, unknown>) => unknown
type Method = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'

const incomeView = (i: ReturnType<typeof addIncome>) => ({ id: i.id, monthlyPeriodId: i.periodId, targetAccountId: i.accountId, sourceName: i.sourceName, expectedAmount: i.expectedAmount, expectedDay: i.expectedDay, isConfirmed: i.isConfirmed })
const debt = (tx: Tx, id: string) => found(tx.get('debts', id), 'La deuda no existe.')
const goal = (tx: Tx, id: string) => found(tx.get('goals', id), 'La meta no existe.')

/** Same addresses the screens already use (src/shared/api/paths.ts). `*` is one path segment. */
const routes: [Method, string, Handler][] = [
  ['GET', '/api/auth/notifications/unread', (tx) => tx.list('notices').sort((a, b) => b.createdAt.localeCompare(a.createdAt)).map((n) => ({ ...n, eventType: n.type }))],
  ['PATCH', '/api/auth/notifications/*/read', (tx, [id]) => tx.remove('notices', id)],

  ['POST', '/api/budgets/periods/open-or-get', (tx, _p, b) => dashboard(tx, openPeriod(tx, requireInt(b.year, 'El año', 2000, 2100), Number(b.month), Number(b.dailyMaxWorkMinutes ?? 480)))],
  ['GET', '/api/budgets/periods/*/*/dashboard', (tx, [y, m]) => {
    const [year, month] = today(tx).split('-').map(Number)
    if (Number(y) === year && Number(m) === month) return dashboard(tx, openPeriod(tx, year, month))
    return dashboard(tx, found(tx.list('periods', (p) => p.year === Number(y) && p.month === Number(m))[0], 'Mes no encontrado.'))
  }],
  ['GET', '/api/budgets/periods', (tx) => { const [y, m] = today(tx).split('-').map(Number); openPeriod(tx, y, m); return listPeriods(tx) }],
  ['GET', '/api/budgets/periods/*/copy-source', (tx, [id]) => copySource(tx, id)],
  ['POST', '/api/budgets/periods/copy', (tx, _p, b) => copyMonth(tx, b)],
  ['GET', '/api/budgets/periods/*/report', (tx, [id]) => report(tx, id)],
  ['GET', '/api/budgets/periods/*/incomes', (tx, [id]) => tx.list('incomes', (i) => i.periodId === id).map(incomeView)],
  ['POST', '/api/budgets/periods/incomes', (tx, _p, b) => incomeView(addIncome(tx, b))],
  ['PUT', '/api/budgets/periods/incomes/*', (tx, [id], b) => incomeView(updateIncome(tx, id, b))],
  ['DELETE', '/api/budgets/periods/incomes/*', (tx, [id]) => tx.remove('incomes', found(tx.get('incomes', id), 'El ingreso no existe.').id)],
  ['PATCH', '/api/budgets/periods/incomes/*/confirm', (tx, [id]) => { tx.put('incomes', { ...found(tx.get('incomes', id), 'El ingreso no existe.'), isConfirmed: true }) }],
  ['GET', '/api/budgets/periods/*/category-budgets', (tx, [id]) => periodBudgets(tx, id)],
  ['POST', '/api/budgets/category-budgets/upsert', (tx, _p, b) => upsertBudget(tx, b)],
  ['GET', '/api/budgets/category-budgets/*', (tx, [id]) => budgetStatus(tx, getBudget(tx, id))],
  ['DELETE', '/api/budgets/category-budgets/*', (tx, [id]) => removeBudget(tx, id)],
  ['POST', '/api/budgets/reallocations', (tx, _p, b) => { const r = reallocate(tx, b); return { id: r.id, fromCategoryBudgetId: r.fromBudgetId, toCategoryBudgetId: r.toBudgetId, movedAmount: r.amount, reason: r.reason, reallocatedAt: r.at } }],
  ['GET', '/api/budgets/periods/*/daily-snapshots', (tx, [id]) => {
    const period = getPeriod(tx, id)
    return tx.list('snapshots', (s) => s.periodId === id).sort((a, b) => a.date.localeCompare(b.date)).map((s) => ({
      monthlyPeriodId: id, date: s.date, safeToSpendToday: s.limit, spentToday: s.spent, remainingToday: s.limit - s.spent, totalCommittedInWeek: s.committed,
      remainingDaysInMonth: daysInMonth(period.year, period.month) - Number(s.date.slice(8)) + 1,
    }))
  }],
  ['POST', '/api/budgets/periods/*/daily-snapshots/recalculate', () => undefined], // every request refreshes today's row
  ['GET', '/api/budgets/categories', (tx) => listCategories(tx)],
  ['POST', '/api/budgets/categories', (tx, _p, b) => createCategory(tx, b)],
  ['PUT', '/api/budgets/categories/*', (tx, [id], b) => updateCategory(tx, id, b)],
  ['DELETE', '/api/budgets/categories/*', (tx, [id]) => removeCategory(tx, id)],

  ['GET', '/api/fixed-expenses', (tx) => listFixed(tx)],
  ['POST', '/api/fixed-expenses', (tx, _p, b) => saveFixed(tx, b)],
  ['PUT', '/api/fixed-expenses/*', (tx, [id], b) => saveFixed(tx, b, id)],
  ['DELETE', '/api/fixed-expenses/*', (tx, [id]) => removeFixed(tx, id)],
  ['POST', '/api/fixed-expenses/*/pay', (tx, [id], b) => payFixed(tx, id, b)],
  ['POST', '/api/fixed-expenses/*/unlink', (tx, [id]) => unlinkFixed(tx, id)],

  ['GET', '/api/loans', (tx) => listLoans(tx)],
  ['GET', '/api/loans/*', (tx, [id]) => getLoan(tx, id)],
  ['POST', '/api/loans', (tx, _p, b) => saveLoan(tx, b)],
  ['PUT', '/api/loans/*', (tx, [id], b) => saveLoan(tx, b, id)],
  ['DELETE', '/api/loans/*', (tx, [id]) => removeLoan(tx, id)],
  ['POST', '/api/loans/*/payments', (tx, [id], b) => addLoanPayment(tx, id, b)],
  ['DELETE', '/api/loans/*/payments/*', (tx, [id, paymentId]) => removeLoanPayment(tx, id, paymentId)],

  ['GET', '/api/transactions/periods/*', (tx, [id]) => tx.list('transactions', (t) => t.periodId === id).sort((a, b) => b.occurredAt.localeCompare(a.occurredAt)).map((t) => transactionView(tx, t))],
  ['POST', '/api/transactions', (tx, _p, b) => transactionView(tx, register(tx, b))],
  ['POST', '/api/transactions/receipts', (tx, _p, b) => transactionView(tx, registerReceipt(tx, b))],
  ['GET', '/api/transactions/mobile-notifications/pending', (tx) => pendingCaptures(tx)],
  ['POST', '/api/transactions/mobile-notifications/reconcile', (tx, _p, b) => reconcile(tx, b)],
  ['DELETE', '/api/transactions/mobile-notifications/*', (tx, [id]) => dismissCapture(tx, id)],
  ['GET', '/api/transactions/people', (tx) => knownPeople(tx)],
  ['PUT', '/api/transactions/*', (tx, [id], b) => transactionView(tx, updateTransaction(tx, id, b))],
  ['GET', '/api/transactions/*', (tx, [id]) => transactionView(tx, found(tx.get('transactions', id), 'El movimiento no existe.'))],
  ['DELETE', '/api/transactions/*', (tx, [id]) => removeTransaction(tx, id)],

  ['GET', '/api/catalogs/accounts', (tx) => listAccounts(tx)],
  ['GET', '/api/catalogs/accounts/*', (tx, [id]) => accountView(tx, id)],
  ['POST', '/api/catalogs/accounts', (tx, _p, b) => createAccount(tx, b)],
  ['PUT', '/api/catalogs/accounts/*', (tx, [id], b) => updateAccount(tx, id, b)],
  ['DELETE', '/api/catalogs/accounts/*', (tx, [id]) => removeAccount(tx, id)],
  ['PUT', '/api/catalogs/merchants/*', (tx, [id], b) => updateMerchant(tx, id, b)],
  ['DELETE', '/api/catalogs/merchants/*', (tx, [id]) => tx.remove('merchants', found(tx.get('merchants', id), 'El comercio no existe.').id)],
  ['GET', '/api/catalogs/account-types', () => ACCOUNT_TYPES],
  ['GET', '/api/catalogs/institutions', () => INSTITUTIONS],
  ['GET', '/api/catalogs/category-groups', () => CATEGORY_GROUPS],
  ['GET', '/api/catalogs/merchants', (tx) => tx.list('merchants').map((m) => ({ ...m, defaultCategoryName: tx.get('categories', m.defaultCategoryId)?.name ?? null }))],

  ['GET', '/api/productivity/backlog', (tx) => backlog(tx)],
  ['POST', '/api/productivity/activities', (tx, _p, b) => createActivity(tx, b)],
  ['POST', '/api/productivity/activities/complete', (tx, _p, b) => complete(tx, b)],
  ['DELETE', '/api/productivity/activities/*', (tx, [id]) => removeActivity(tx, id)],
  ['GET', '/api/productivity/planner/*', (tx, [monday]) => board(tx, monday)],
  ['POST', '/api/productivity/planner/schedule', (tx, _p, b) => schedule(tx, b)],
  ['PATCH', '/api/productivity/planner/activities/*/to-backlog', (tx, [id]) => toBacklog(tx, id)],

  ['GET', '/api/debts-and-goals/debt-types', () => DEBT_TYPES],
  ['GET', '/api/debts-and-goals/debts', (tx) => tx.list('debts', (d) => !d.isSettled).map(debtView)],
  ['GET', '/api/debts-and-goals/debts/*', (tx, [id]) => debtView(debt(tx, id))],
  ['POST', '/api/debts-and-goals/debts', (tx, _p, b) => createDebt(tx, b)],
  ['PATCH', '/api/debts-and-goals/debts/*/settle', (tx, [id]) => { tx.put('debts', { ...debt(tx, id), isSettled: true }) }],
  ['GET', '/api/debts-and-goals/debts/*/installments', (tx, [id]) => debtView(debt(tx, id)).installments],
  ['GET', '/api/debts-and-goals/debts/*/credit-card-profile', (tx, [id]) => ({ debtId: id, ...found(debt(tx, id).card ?? undefined, 'La deuda no tiene tarjeta.') })],
  ['PUT', '/api/debts-and-goals/debts/*/credit-card-profile', (tx, [id], b) => ({
    debtId: id, ...tx.put('debts', { ...debt(tx, id), card: {
      financialAccountId: found(tx.get('accounts', String(b.financialAccountId)), 'La cuenta no existe.').id, creditLimit: requireAmount(b.creditLimit, 'El cupo'),
      billingCutoffDay: requireInt(b.billingCutoffDay, 'El día de corte', 1, 31), paymentDueDay: requireInt(b.paymentDueDay, 'El día de pago', 1, 31),
    } }).card,
  })],
  ['PATCH', '/api/debts-and-goals/installments/*/pay', (tx, [id]) => payInstallment(tx, id)],
  ['GET', '/api/debts-and-goals/installments/*/settlements', (tx, [id]) => tx.list('transactions', (t) => t.installmentId === id).map((t) => ({ transactionId: t.id, debtInstallmentId: id, amountApplied: t.amount }))],
  ['GET', '/api/debts-and-goals/savings-goals', (tx) => tx.list('goals', (g) => !g.isAchieved).sort((a, b) => a.priorityOrder - b.priorityOrder).map((g) => goalView(tx, g))],
  ['GET', '/api/debts-and-goals/savings-goals/*', (tx, [id]) => goalView(tx, goal(tx, id))],
  ['POST', '/api/debts-and-goals/savings-goals', (tx, _p, b) => createGoal(tx, b)],
  ['PATCH', '/api/debts-and-goals/savings-goals/*/achieve', (tx, [id]) => { tx.put('goals', { ...goal(tx, id), isAchieved: true }) }],
  ['GET', '/api/debts-and-goals/savings-goals/*/deposits', (tx, [id]) => tx.list('transactions', (t) => t.goalId === id).map((t) => ({ transactionId: t.id, savingsGoalId: id }))],
  ['GET', '/api/debts-and-goals/savings-goals/*/total-saved', (tx, [id]) => ({ totalSaved: goalView(tx, goal(tx, id)).currentSavedAmount })],
  ['GET', '/api/debts-and-goals/savings-goals/*/milestones', (tx, [id]) => goalView(tx, goal(tx, id)).milestones],
  ['POST', '/api/debts-and-goals/savings-goals/milestones', (tx, _p, b) => {
    const g = goal(tx, String(b.savingsGoalId))
    const m = { id: newId(), name: requireText(b.milestoneName, 'El nombre', 80), targetAmount: requireAmount(b.targetAmount, 'El monto'), reachedAt: null }
    return goalView(tx, tx.put('goals', { ...g, milestones: [...g.milestones, m] })).milestones.at(-1)
  }],

  ['POST', '/api/simulations/purchase', (tx, _p, b) => simulatePurchase(tx, b)],
]

/** Exact segments win over `*`, so "/activities/complete" never reads as an id. */
function match(method: string, path: string): [Handler, string[]] {
  const parts = path.split('/')
  let best: { handler: Handler; params: string[] } | undefined
  for (const [m, pattern, handler] of routes) {
    const expected = pattern.split('/')
    if (m !== method || expected.length !== parts.length || !expected.every((e, k) => e === '*' || e === parts[k])) continue
    const params = parts.filter((_, k) => expected[k] === '*').map(decodeURIComponent)
    if (!best || params.length < best.params.length) best = { handler, params }
  }
  if (!best) throw new RuleError(`Función no disponible: ${method} ${path}`, 404)
  return [best.handler, best.params]
}

export async function handle(db: Db, method: string, path: string, body?: unknown) {
  const [handler, params] = match(method, path)
  return db.run((tx) => {
    const result = handler(tx, params, (body ?? {}) as Record<string, unknown>)
    saveSnapshot(tx)
    return result
  })
}
