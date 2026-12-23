import { addNotice, findOverdraft, getPeriod, installmentFor, openPeriod, periodOfDay, watchingBudgets } from './budget'
import { ACCOUNT_TYPES, DEBT_TYPES, INSTITUTIONS, RuleError, addMonths, dayOf, found, isDay, newId, requireAmount, requireInt, requireText, round2, sum } from './core'
import type { Capture, Debt, Goal, Transaction, Tx } from './db'

type Body = Record<string, unknown>
const CLOCK_TOLERANCE_MS = 5 * 60_000

// ---- Accounts ----
export const accountView = (tx: Tx, id: string) => {
  const a = found(tx.get('accounts', id), 'La cuenta no existe.')
  const movements = tx.list('transactions', (t) => t.accountId === id)
  return {
    id: a.id, name: a.name, accountTypeCode: a.accountTypeCode, accountTypeName: ACCOUNT_TYPES.find((t) => t.code === a.accountTypeCode)?.name ?? '',
    institutionId: a.institutionId, institutionName: INSTITUTIONS.find((i) => i.id === a.institutionId)?.name ?? '', initialBalance: a.initialBalance,
    currentBalance: round2(a.initialBalance + sum(movements, (t) => (t.isInflow ? t.amount : -t.amount))), isActive: true,
  }
}
export const listAccounts = (tx: Tx) => tx.list('accounts').sort((a, b) => a.createdAt.localeCompare(b.createdAt)).map((a) => accountView(tx, a.id))
export function createAccount(tx: Tx, body: Body) {
  const name = requireText(body.name, 'El nombre', 80)
  if (tx.list('accounts', (a) => a.name.toLowerCase() === name.toLowerCase()).length) throw new RuleError(`Ya tienes una cuenta con el nombre '${name}'.`)
  const type = found(ACCOUNT_TYPES.find((t) => t.id === body.accountTypeId), 'El tipo de cuenta no existe.')
  const institution = found(INSTITUTIONS.find((i) => i.id === body.institutionId), 'La institución no existe.')
  const initialBalance = Number(body.initialBalance ?? 0)
  if (!Number.isFinite(initialBalance) || (initialBalance < 0 && type.code !== 'CREDIT_CARD')) throw new RuleError('El saldo inicial no es válido.')
  const row = tx.put('accounts', { id: newId(), accountTypeCode: type.code, institutionId: institution.id, name, initialBalance: round2(initialBalance), createdAt: tx.now.toISOString() })
  return accountView(tx, row.id)
}

// ---- Transactions ----
export const transactionView = (tx: Tx, t: Transaction) => ({
  id: t.id, description: t.description, totalAmount: t.amount, isInflow: t.isInflow, financialAccountName: tx.get('accounts', t.accountId)?.name ?? '',
  merchantName: tx.get('merchants', t.merchantId)?.name ?? null, occurredAt: t.occurredAt,
  categorySplits: t.splits.map((s) => { const c = tx.get('categories', s.categoryId); return { categoryId: s.categoryId, categoryName: c?.name ?? '', colorHex: c?.colorHex ?? '#3B82F6', iconName: c?.iconName ?? 'tag', allocatedAmount: s.amount } }),
})

export function register(tx: Tx, body: Body): Transaction {
  const period = getPeriod(tx, body.monthlyPeriodId)
  const account = found(tx.get('accounts', String(body.financialAccountId)), 'La cuenta no existe.')
  const amount = requireAmount(body.totalAmount, 'El monto')
  const isInflow = Boolean(body.isInflow)
  const occurredAt = body.occurredAt ? new Date(String(body.occurredAt)) : tx.now
  if (Number.isNaN(occurredAt.getTime()) || occurredAt.getTime() > tx.now.getTime() + CLOCK_TOLERANCE_MS) throw new RuleError('La fecha del movimiento no puede ser futura.')

  const splits = ((body.categorySplits as { categoryId: string; allocatedAmount: number }[] | null | undefined) ?? [])
    .map((s) => ({ categoryId: found(tx.get('categories', s.categoryId), 'La categoría no existe.').id, amount: requireAmount(s.allocatedAmount, 'El monto') }))
  if (new Set(splits.map((s) => s.categoryId)).size !== splits.length) throw new RuleError('Cada categoría puede aparecer una sola vez.')
  if (splits.length && sum(splits, (s) => s.amount) !== amount) throw new RuleError('La suma de las categorías debe ser igual al monto total.')

  const installmentId = body.debtInstallmentId ? String(body.debtInstallmentId) : null
  const goal = body.savingsGoalId ? found(tx.get('goals', String(body.savingsGoalId)), 'La meta no existe.') : null
  if (!isInflow) for (const s of splits) { const overdraft = findOverdraft(tx, period.id, s.categoryId, s.amount); if (overdraft) throw overdraft }

  return watchingBudgets(tx, () => {
    const row = tx.put('transactions', {
      id: newId(), periodId: period.id, accountId: account.id, merchantId: body.merchantId ? String(body.merchantId) : null,
      description: requireText(body.description, 'La descripción', 200), amount, isInflow, occurredAt: occurredAt.toISOString(), splits, installmentId, goalId: goal?.id ?? null,
    })
    if (installmentId) settleInstallment(tx, installmentId)
    if (goal) refreshGoal(tx, goal)
    return row
  })
}

export function removeTransaction(tx: Tx, id: string) {
  const row = found(tx.get('transactions', id), 'El movimiento no existe.')
  tx.remove('transactions', id)
  if (row.installmentId) settleInstallment(tx, row.installmentId)
  const goal = tx.get('goals', row.goalId)
  if (goal) refreshGoal(tx, goal)
}

// ---- Debts ----
const debtOf = (tx: Tx, installmentId: string) => found(tx.list('debts', (d) => d.installments.some((i) => i.id === installmentId))[0], 'La cuota no existe.')
const installmentTotal = (i: Debt['installments'][number]) => round2(i.principalPortion + i.interestPortion)

function settleInstallment(tx: Tx, installmentId: string, force = false) {
  const debt = debtOf(tx, installmentId)
  const paid = sum(tx.list('transactions', (t) => t.installmentId === installmentId), (t) => t.amount)
  const installments = debt.installments.map((i) => (i.id === installmentId ? { ...i, isPaid: force || paid >= installmentTotal(i) } : i))
  return tx.put('debts', { ...debt, installments, isSettled: installments.every((i) => i.isPaid) })
}
export const payInstallment = (tx: Tx, id: string) => installmentView(settleInstallment(tx, id, true).installments.find((i) => i.id === id)!)

const installmentView = (i: Debt['installments'][number]) => ({ ...i, totalInstallmentAmount: installmentTotal(i) })
export const debtView = (d: Debt) => ({
  id: d.id, creditorName: d.creditorName, debtTypeCode: d.typeCode, principalAmount: d.principalAmount, interestRateMonthly: d.interestRateMonthly, isSettled: d.isSettled,
  remainingBalance: sum(d.installments.filter((i) => !i.isPaid), (i) => i.principalPortion), totalInstallments: d.installments.length, paidInstallmentsCount: d.installments.filter((i) => i.isPaid).length,
  installments: d.installments.map(installmentView),
})
export function createDebt(tx: Tx, body: Body) {
  const type = found(DEBT_TYPES.find((t) => t.id === body.debtTypeId), 'El tipo de deuda no existe.')
  const principal = requireAmount(body.principalAmount, 'El monto')
  const rate = requireAmount(body.interestRateMonthly ?? 0, 'El interés', 0)
  const count = requireInt(body.totalInstallments, 'El número de cuotas', 1, 360)
  const first = body.firstInstallmentDueDate
  if (!isDay(first)) throw new RuleError('La fecha de la primera cuota no es válida.')

  const payment = installmentFor(principal, rate / 100, count)
  let remaining = principal
  const installments = Array.from({ length: count }, (_, k) => {
    const interestPortion = round2(remaining * (rate / 100))
    // The last one absorbs the rounding: the principal always adds up exactly.
    const principalPortion = k === count - 1 ? remaining : Math.min(remaining, Math.max(0, round2(payment - interestPortion)))
    remaining = round2(remaining - principalPortion)
    return { id: newId(), installmentNumber: k + 1, dueDate: addMonths(first, k), principalPortion, interestPortion, isPaid: false }
  })
  return debtView(tx.put('debts', { id: newId(), typeCode: type.code, creditorName: requireText(body.creditorName, 'El acreedor', 120), principalAmount: principal, interestRateMonthly: rate, isSettled: false, installments, card: null }))
}

// ---- Savings goals ----
const savedFor = (tx: Tx, goalId: string) => sum(tx.list('transactions', (t) => t.goalId === goalId), (t) => t.amount)
function refreshGoal(tx: Tx, goal: Goal) {
  const saved = savedFor(tx, goal.id)
  tx.put('goals', {
    ...goal, isAchieved: saved >= goal.totalTargetCost,
    milestones: goal.milestones.map((m) => ({ ...m, reachedAt: saved >= m.targetAmount ? m.reachedAt ?? tx.now.toISOString() : null })),
  })
}
export function goalView(tx: Tx, g: Goal) {
  const saved = savedFor(tx, g.id)
  return {
    id: g.id, itemName: g.itemName, holdingAccountName: tx.get('accounts', g.accountId)?.name ?? '', totalTargetCost: g.totalTargetCost, currentSavedAmount: saved,
    remainingAmount: Math.max(0, round2(g.totalTargetCost - saved)), progressPercentage: Math.min(100, round2((saved / g.totalTargetCost) * 100)),
    desiredPurchaseDate: g.desiredPurchaseDate, priorityOrder: g.priorityOrder, isAchieved: g.isAchieved,
    milestones: g.milestones.map((m) => ({ id: m.id, milestoneName: m.name, targetAmount: m.targetAmount, isReached: !!m.reachedAt, reachedAt: m.reachedAt })),
  }
}
export function createGoal(tx: Tx, body: Body) {
  if (!isDay(body.desiredPurchaseDate)) throw new RuleError('La fecha deseada no es válida.')
  return goalView(tx, tx.put('goals', {
    id: newId(), accountId: found(tx.get('accounts', String(body.holdingAccountId)), 'La cuenta no existe.').id, itemName: requireText(body.itemName, 'El nombre', 150),
    totalTargetCost: requireAmount(body.totalTargetCost, 'El costo'), desiredPurchaseDate: body.desiredPurchaseDate, priorityOrder: Number(body.priorityOrder ?? 1), isAchieved: false, createdAt: tx.now.toISOString(), milestones: [],
  }))
}

// ---- Captured bank notices ----
export const UNKNOWN_MERCHANT = 'Comercio por clasificar'
// \b does not see accented letters as part of a word, so the edges are explicit.
const word = (alternatives: string) => new RegExp(`(?<!\\p{L})(?:${alternatives})(?!\\p{L})`, 'iu')
const INFLOW = word('recibiste|te\\s+(?:enviaron|envi[oó]|consignaron|consign[oó]|transfirieron|transfiri[oó]|abonaron|abon[oó]|pagaron|pag[oó])')
const OUTFLOW = word('pagaste|compraste|compra|enviaste|transferiste|retiraste|retiro')
const AMOUNT = /\$\s?([0-9][0-9.,]*)/
const MERCHANT = /(?<!\p{L})(?:en|a)\s+([\p{L}\p{N}\s.\-&*']+)/iu
/** Where the merchant ends and the rest of the sentence begins. */
const MERCHANT_END = /\s+(?:a\s+las|el\s+\d|con\s+tu|con\s+la|desde\s+tu|por\s+\$?|ref\b).*$/iu

/** "45.900", "1.234.567,50" and "45,900.00" are all written by Colombian banks. */
export function parseCop(raw: string): number {
  let s = raw.replace(/[.,]+$/, '')
  const last = Math.max(s.lastIndexOf('.'), s.lastIndexOf(','))
  const decimals = last >= 0 && s.length - last - 1 !== 3 ? s.slice(last + 1) : ''
  if (decimals) s = s.slice(0, last)
  return round2(Number(`${s.replace(/[.,]/g, '')}.${decimals || '0'}`)) || 0
}

export function parseNotice(text: string): { kind: 'payment'; amount: number; merchant: string } | { kind: 'inflow' | 'ignored' } {
  if (INFLOW.test(text) && !OUTFLOW.test(text)) return { kind: 'inflow' }
  const amount = parseCop(AMOUNT.exec(text)?.[1] ?? '')
  if (amount <= 0) return { kind: 'ignored' }
  const merchant = (MERCHANT.exec(text)?.[1] ?? '').replace(/\s+/g, ' ').replace(MERCHANT_END, '').replace(/[\s.,\-&]+$/, '').trim().slice(0, 120)
  return { kind: 'payment', amount, merchant: merchant || UNKNOWN_MERCHANT }
}

const findMerchant = (tx: Tx, name: string) => tx.list('merchants', (m) => m.name.toLowerCase() === name.toLowerCase())[0]
export const captureView = (tx: Tx, c: Capture) => ({
  logId: c.id, institutionName: INSTITUTIONS.find((i) => i.id === c.institutionId)?.name ?? 'Banco', rawNotificationText: c.text, extractedAmount: c.amount, extractedMerchantName: c.merchantName,
  suggestedCategoryId: findMerchant(tx, c.merchantName)?.defaultCategoryId ?? null, capturedAt: c.capturedAt, generatedTransactionId: c.transactionId,
})
export const pendingCaptures = (tx: Tx) => tx.list('captures', (c) => !c.transactionId).sort((a, b) => b.capturedAt.localeCompare(a.capturedAt)).map((c) => captureView(tx, c))

const registerCapture = (tx: Tx, c: Capture, periodId: string, accountId: string, categoryId: string, merchantId: string | null) =>
  tx.put('captures', {
    ...c, transactionId: register(tx, {
      monthlyPeriodId: periodId, financialAccountId: accountId, description: `Pago en ${c.merchantName}`, totalAmount: c.amount, isInflow: false, merchantId,
      categorySplits: [{ categoryId, allocatedAmount: c.amount }], occurredAt: c.capturedAt,
    }).id,
  })

export function capture(tx: Tx, notice: { id: string; bankPackage: string; text: string; occurredAt: number }) {
  const institution = INSTITUTIONS.find((i) => i.androidPackageName === notice.bankPackage)
  const parsed = parseNotice(notice.text)
  if (!institution || parsed.kind !== 'payment' || tx.list('captures', (c) => c.eventId === notice.id).length) return

  let row = tx.put('captures', {
    id: newId(), eventId: notice.id, institutionId: institution.id, text: notice.text, amount: parsed.amount, merchantName: parsed.merchant,
    capturedAt: new Date(Math.min(notice.occurredAt, tx.now.getTime())).toISOString(), transactionId: null,
  })

  // Registers by itself only when nothing has to be guessed; otherwise the user decides.
  const merchant = findMerchant(tx, row.merchantName)
  const category = tx.get('categories', merchant?.defaultCategoryId)
  const [year, month] = dayOf(row.capturedAt).split('-').map(Number)
  const period = openPeriod(tx, year, month)
  const accounts = tx.list('accounts', (a) => a.institutionId === institution.id)
  if (merchant && category && accounts.length === 1 && !findOverdraft(tx, period.id, category.id, row.amount)) {
    row = registerCapture(tx, row, period.id, accounts[0].id, category.id, merchant.id)
  }

  const amount = `$${row.amount.toLocaleString('es-CO', { maximumFractionDigits: 0 })}`
  if (!row.transactionId) addNotice(tx, 'MOBILE_PAYMENT_CAPTURED', `Pago detectado en ${institution.name}`, `Se detectó un movimiento por ${amount} en ${row.merchantName}. Confirma su categoría.`)
  tx.emit('MobilePaymentCaptured', captureView(tx, row))
}

export function reconcile(tx: Tx, body: Body) {
  const row = found(tx.get('captures', String(body.notificationLogId)), 'El pago capturado no existe.')
  if (row.transactionId) throw new RuleError('Este pago ya fue clasificado.')
  const category = found(tx.get('categories', String(body.categoryId)), 'La categoría no existe.')
  let merchantId: string | null = null
  // Learning the generic name would file every unidentified payment under this category.
  if (row.merchantName !== UNKNOWN_MERCHANT) {
    const known = findMerchant(tx, row.merchantName)
    const learn = body.saveCategoryAsDefaultForMerchant !== false
    merchantId = tx.put('merchants', { id: known?.id ?? newId(), name: known?.name ?? row.merchantName, defaultCategoryId: learn ? category.id : known?.defaultCategoryId ?? null }).id
  }
  // The payment belongs to the month it was made, even when it is filed later.
  const period = periodOfDay(tx, dayOf(row.capturedAt)) ?? getPeriod(tx, body.monthlyPeriodId)
  registerCapture(tx, row, period.id, String(body.financialAccountId), category.id, merchantId)
}
export function dismissCapture(tx: Tx, id: string) {
  if (found(tx.get('captures', id), 'El pago capturado no existe.').transactionId) throw new RuleError('Este pago ya fue registrado; elimina el movimiento.')
  tx.remove('captures', id)
}
