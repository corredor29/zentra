import { beforeEach, describe, expect, it } from 'vitest'
import { createBackup, parseBackup } from './backup'
import { Db, type Change, type Storage } from './db'
import { capture, parseCop, parseNotice } from './money'
import { handle } from './router'

class MemoryStorage implements Storage {
  rows = new Map<string, { collection: string; id: string; json: string }>()
  fail = false
  async load() { return [...this.rows.values()] }
  async write(changes: Change[]) {
    if (this.fail) throw new Error('disco lleno')
    for (const c of changes) if (c.json === null) this.rows.delete(`${c.collection}/${c.id}`); else this.rows.set(`${c.collection}/${c.id}`, { collection: c.collection, id: c.id, json: c.json })
  }
}

// Thursday December 10, 10:00 in Bogotá: 22 days left and the week began on Monday 7.
const DEC10 = '2026-12-10T15:00:00Z', DEC5 = '2026-12-05T15:00:00Z'
let now: Date, storage: MemoryStorage, db: Db, account: string, food: string, fun: string, period: string

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const call = async (method: string, path: string, body?: unknown): Promise<any> => (await handle(db, method, path, body)).result
const status = async (work: Promise<unknown>) => work.then(() => 200, (e) => e.status)
const budget = (categoryId: string, limit: number) => call('POST', '/api/budgets/category-budgets/upsert', { monthlyPeriodId: period, categoryId, initialAssignedLimit: limit })
const spend = (amount: number, categoryId?: string, occurredAt = now.toISOString(), extra = {}) => call('POST', '/api/transactions', {
  monthlyPeriodId: period, financialAccountId: account, description: 'Gasto', totalAmount: amount, isInflow: false, occurredAt,
  categorySplits: categoryId ? [{ categoryId, allocatedAmount: amount }] : undefined, ...extra,
})
const board = () => call('GET', '/api/budgets/periods/2026/12/dashboard')
const limit = async () => (await board()).dailyStatus
const notice = (id: string, text: string, occurredAt = now.getTime()) => db.run((tx) => capture(tx, { id, bankPackage: 'com.nequi.MobileApp', text, occurredAt }))
const pending = () => call('GET', '/api/transactions/mobile-notifications/pending')
const classify = (logId: string, categoryId = food) => call('POST', '/api/transactions/mobile-notifications/reconcile', { notificationLogId: logId, monthlyPeriodId: period, financialAccountId: account, categoryId })

beforeEach(async () => {
  now = new Date(DEC10)
  storage = new MemoryStorage()
  db = await Db.open(storage, () => now)
  account = (await call('POST', '/api/catalogs/accounts', { accountTypeId: 'DIGITAL_WALLET', institutionId: 'nequi', name: 'Nequi', initialBalance: 0 })).id
  const categories = await call('GET', '/api/budgets/categories')
  food = categories.find((c: { name: string }) => c.name === 'Alimentación').id
  fun = categories.find((c: { name: string }) => c.name === 'Entretenimiento').id
  period = (await board()).periodId
  await budget(food, 2_000_000)
  await budget(fun, 200_000)
})

describe('tope diario', () => {
  it('se adapta al ahorro y al exceso', async () => {
    expect(await limit()).toMatchObject({ safeToSpendToday: 100_000, spentToday: 0, remainingDaysInMonth: 22 })
    await spend(220_000, food, DEC5)
    expect((await limit()).safeToSpendToday).toBe(90_000)
    await spend(50_000, food)
    expect(await limit()).toMatchObject({ safeToSpendToday: 90_000, spentToday: 50_000, remainingToday: 40_000 })
    now = new Date('2026-12-11T15:00:00Z')
    expect(await limit()).toMatchObject({ safeToSpendToday: 91_904.76, spentToday: 0, remainingDaysInMonth: 21 })
    await spend(300_000, undefined, DEC5)
    expect((await limit()).safeToSpendToday).toBe(77_619.05)
  })

  it('usa el día de Colombia', async () => {
    now = new Date('2027-01-01T02:00:00Z') // still December 31, 21:00
    await spend(1_000, food)
    expect(await limit()).toMatchObject({ date: '2026-12-31', spentToday: 1_000, remainingDaysInMonth: 1 })
  })

  it('solo reserva las actividades de la semana en curso', async () => {
    const activity = await call('POST', '/api/productivity/activities', { title: 'Viaje', reservedAmount: 220_000, budgetCategoryId: food })
    const move = (weekMondayDate: string) => call('POST', '/api/productivity/planner/schedule', { activityId: activity.id, weekMondayDate, dayOfWeek: 5, listSortOrder: 1 })
    expect((await limit()).totalCommittedInWeek).toBe(0)
    await move('2026-12-14')
    expect((await limit()).totalCommittedInWeek).toBe(0)
    await move('2026-12-07')
    expect(await limit()).toMatchObject({ totalCommittedInWeek: 220_000, safeToSpendToday: 90_000 })
  })
})

describe('presupuesto', () => {
  it('el flujo libre no sube al pagar una cuota ni al abonar a una meta', async () => {
    await call('POST', '/api/budgets/periods/incomes', { monthlyPeriodId: period, targetAccountId: account, sourceName: 'Salario', expectedAmount: 5_000_000, expectedDay: 1 })
    const debt = await call('POST', '/api/debts-and-goals/debts', { debtTypeId: 'PERSONAL_LOAN', creditorName: 'Banco', principalAmount: 1_200_000, interestRateMonthly: 0, totalInstallments: 12, firstInstallmentDueDate: '2026-12-15' })
    const goal = await call('POST', '/api/debts-and-goals/savings-goals', { holdingAccountId: account, itemName: 'Moto', totalTargetCost: 1_200_000, desiredPurchaseDate: '2027-05-20' })
    const expected = { totalDebtInstallmentsThisMonth: 100_000, totalSavingsGoalsThisMonth: 200_000, unassignedFreeCashFlow: 2_500_000 }
    expect(await board()).toMatchObject(expected)
    await spend(100_000, undefined, DEC10, { debtInstallmentId: debt.installments[0].id })
    await spend(300_000, undefined, DEC10, { savingsGoalId: goal.id })
    expect(await board()).toMatchObject({ ...expected, dailyStatus: { spentToday: 0, safeToSpendToday: 100_000 } })
    expect((await call('GET', `/api/debts-and-goals/debts/${debt.id}`)).paidInstallmentsCount).toBe(1)
    expect((await call('GET', `/api/debts-and-goals/savings-goals/${goal.id}`)).currentSavedAmount).toBe(300_000)
  })

  it('las cuotas suman el capital exacto y no saltan de mes', async () => {
    const debt = await call('POST', '/api/debts-and-goals/debts', { debtTypeId: 'FREE_INVESTMENT', creditorName: 'Banco', principalAmount: 1_000_000, interestRateMonthly: 2.1, totalInstallments: 7, firstInstallmentDueDate: '2026-12-31' })
    expect(debt.remainingBalance).toBe(1_000_000)
    expect(debt.installments.map((i: { dueDate: string }) => i.dueDate).slice(0, 4)).toEqual(['2026-12-31', '2027-01-31', '2027-02-28', '2027-03-31'])
  })

  it('un sobregiro exige reasignar saldo', async () => {
    const error = await spend(230_000, fun).catch((e) => e)
    expect(error).toMatchObject({ status: 409, code: 'BUDGET_OVERDRAFT', details: { excess: 30_000 } })
    const budgets = (await board()).categoryBudgets
    const id = (c: string) => budgets.find((b: { categoryId: string }) => b.categoryId === c).categoryBudgetId
    await call('POST', '/api/budgets/reallocations', { fromCategoryBudgetId: id(food), toCategoryBudgetId: id(fun), movedAmount: 30_000 })
    await spend(230_000, fun)
  })

  it('avisa una sola vez por cada nivel', async () => {
    const alerts = async () => (await call('GET', '/api/auth/notifications/unread')).length
    await spend(100_000, fun); expect(await alerts()).toBe(0)
    await spend(65_000, fun); expect(await alerts()).toBe(1)
    await spend(5_000, fun); expect(await alerts()).toBe(1)
    await spend(30_000, fun); expect(await alerts()).toBe(2)
  })

  it('completar una actividad con costo registra el gasto una vez', async () => {
    const activity = await call('POST', '/api/productivity/activities', { title: 'Cine', reservedAmount: 200_000, budgetCategoryId: fun, weekMondayDate: '2026-12-07', dayOfWeek: 4 })
    expect(await status(call('POST', '/api/productivity/activities/complete', { activityId: activity.id }))).toBe(400)
    for (let k = 0; k < 2; k++) await call('POST', '/api/productivity/activities/complete', { activityId: activity.id, financialAccountIdForPayment: account })
    expect(await call('GET', `/api/transactions/periods/${period}`)).toHaveLength(1)
    expect((await limit()).totalCommittedInWeek).toBe(0)
  })

  it('no acepta fechas futuras', async () => { expect(await status(spend(1_000, food, '2026-12-12T00:00:00Z'))).toBe(400) })
})

describe('captura de pagos', () => {
  it('aprende el comercio y el siguiente pago se registra solo', async () => {
    await notice('1', 'Pagaste $30.000 en Tienda Nueva.')
    const [first] = await pending()
    expect(first).toMatchObject({ extractedAmount: 30_000, extractedMerchantName: 'Tienda Nueva', institutionName: 'Nequi' })
    expect(await limit()).toMatchObject({ spentToday: 30_000, pendingUnreconciledAmount: 30_000 })
    await classify(first.logId)
    expect(await limit()).toMatchObject({ spentToday: 30_000, pendingUnreconciledAmount: 0 })
    await notice('2', 'Pagaste $20.000 en TIENDA NUEVA')
    expect(await pending()).toHaveLength(0)
    expect((await limit()).spentToday).toBe(50_000)
  })

  it('no repite un aviso entregado dos veces', async () => {
    await notice('1', 'Pagaste $5.000 en Cafe')
    await notice('1', 'Pagaste $5.000 en Cafe')
    expect(await pending()).toHaveLength(1)
  })

  it('no adivina: dos cuentas del banco o un sobregiro quedan pendientes', async () => {
    await notice('1', 'Pagaste $1.000 en Cine'); await classify((await pending())[0].logId, fun)
    await notice('2', 'Pagaste $900.000 en Cine')
    expect(await pending()).toHaveLength(1)
    expect(await status(classify((await pending())[0].logId, fun))).toBe(409)
    await call('POST', '/api/catalogs/accounts', { accountTypeId: 'DIGITAL_WALLET', institutionId: 'nequi', name: 'Nequi 2' })
    await notice('3', 'Pagaste $2.000 en Cine')
    expect((await pending()).filter((p: { suggestedCategoryId: string }) => p.suggestedCategoryId === fun)).toHaveLength(2)
  })

  it.each([
    ['Pagaste $45.900 en Exito Calle 10', 45_900, 'Exito Calle 10'],
    ['Compra aprobada por $9.000. en Panadería Ñandú', 9_000, 'Panadería Ñandú'],
    ['Compraste $1.234.567,50 en Tienda con tu T.Deb *1234', 1_234_567.5, 'Tienda'],
    ['Pagaste $12.000 en Exito a las 10:30', 12_000, 'Exito'],
    ['Cobro por $7.000', 7_000, 'Comercio por clasificar'],
  ])('lee «%s»', (text, amount, merchant) => expect(parseNotice(text)).toEqual({ kind: 'payment', amount, merchant }))

  it.each([
    ['Enviaste 20.000 pesos a Juan Perez', 'Juan Perez'], ['Transferencia enviada. 20.000 COP a Juan Perez', 'Juan Perez'],
    ['Enviaste COP 20.000 a Juan Perez', 'Juan Perez'], ['Tu transferencia por $20.000 a Juan Perez fue exitosa', 'Juan Perez'],
  ])('lee la transferencia «%s»', (text, merchant) => expect(parseNotice(text)).toEqual({ kind: 'payment', amount: 20_000, merchant }))
  it.each([['Te enviaron $50.000', 'inflow'], ['Juan te envió $50.000. Ya los tienes', 'inflow'], ['Recibiste una transferencia por $50.000', 'inflow'], ['Tu clave dinámica es 123456', 'ignored']])('no cuenta como gasto «%s»', (text, kind) => expect(parseNotice(text).kind).toBe(kind))
  it('entiende los dos formatos de miles', () => expect(['45.900', '45,900.00', '45.900,00', '1,234,567', '900'].map(parseCop)).toEqual([45_900, 45_900, 45_900, 1_234_567, 900]))
})

describe('datos', () => {
  it('si falla la escritura no cambia nada y la app sigue funcionando', async () => {
    storage.fail = true
    await expect(spend(1_000, food)).rejects.toThrow('disco lleno')
    storage.fail = false
    expect((await limit()).spentToday).toBe(0)
    await spend(2_000, food)
    expect((await limit()).spentToday).toBe(2_000)
  })

  it('todo sobrevive a cerrar la app y a restaurar una copia', async () => {
    await spend(2_000, food)
    const before = await board()
    const reopened = await Db.open(storage, () => now)
    expect((await handle(reopened, 'GET', '/api/budgets/periods/2026/12/dashboard')).result).toEqual(before)

    const other = await Db.open(new MemoryStorage(), () => now)
    await handle(other, 'GET', '/api/budgets/categories')
    await other.import((await parseBackup(await createBackup(db))).data)
    expect((await handle(other, 'GET', '/api/budgets/periods/2026/12/dashboard')).result).toEqual(before)
    expect((await handle(other, 'GET', '/api/budgets/categories')).result).toHaveLength(10)
  })

  it('rechaza archivos dañados o de otra versión', async () => {
    const good = JSON.parse(await createBackup(db))
    const bad = ['hola', '{}', 'null', JSON.stringify({ ...good, version: 99 }), JSON.stringify({ ...good, data: { ...good.data, budgets: [{ id: 'x' }] } }), JSON.stringify({ ...good, data: { ...good.data, accounts: 'x' } })]
    for (const text of bad) await expect(parseBackup(text), text.slice(0, 40)).rejects.toThrow()
  })
})

describe('comprobantes', () => {
  const file = (extra = {}) => call('POST', '/api/transactions/receipts', {
    monthlyPeriodId: period, financialAccountId: account, recipient: 'Juan Perez', reason: 'Mercado', totalAmount: 30_000, occurredAt: now.toISOString(), categorySplits: [{ categoryId: food, allocatedAmount: 30_000 }], ...extra,
  })
  it('guarda persona, motivo, fecha y hora, y descuenta del sobre', async () => {
    await budget(food, 100_000)
    const tx = await file()
    expect(tx).toMatchObject({ source: 'receipt', recipient: 'Juan Perez', reason: 'Mercado', totalAmount: 30_000, occurredAt: now.toISOString() })
    expect((await board()).categoryBudgets.find((c: { categoryId: string }) => c.categoryId === food).availableAmount).toBe(70_000)
    expect((await call('GET', `/api/transactions/periods/${period}`))[0]).toMatchObject({ recipient: 'Juan Perez', reason: 'Mercado' })
  })
  it('no cuenta dos veces el mismo pago, salvo que se confirme', async () => {
    await file()
    await expect(file()).rejects.toMatchObject({ code: 'DUPLICATE_PAYMENT' })
    await file({ allowDuplicate: true })
    await notice('n1', 'Pagaste $77.000 en Tienda Nueva')
    await expect(file({ totalAmount: 77_000, categorySplits: [{ categoryId: food, allocatedAmount: 77_000 }] })).rejects.toMatchObject({ code: 'DUPLICATE_PAYMENT' })
  })
  it('respeta el saldo del sobre y exige a quién se envió', async () => {
    await budget(food, 10_000)
    await expect(file()).rejects.toMatchObject({ code: 'BUDGET_OVERDRAFT' })
    await expect(file({ recipient: ' ' })).rejects.toThrow('no puede estar vacío')
  })
})
