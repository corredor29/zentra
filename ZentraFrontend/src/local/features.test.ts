import { beforeEach, describe, expect, it } from 'vitest'
import { createBackup, parseBackup } from './backup'
import { Db, type Change } from './db'
import { reportToPdf, reportToXlsx } from './export'
import { DEFAULT_REMINDERS, reminders, widgetDays } from './reminders'
import { handle } from './router'

const memory = () => ({ load: async () => [], write: async (_: Change[]) => undefined })
let now: Date, db: Db, account: string, food: string, home: string, period: string
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const call = async (method: string, path: string, body?: unknown): Promise<any> => (await handle(db, method, path, body)).result
const fails = (work: Promise<unknown>) => work.then(() => null, (e) => e.message as string)
const budget = (categoryId: string, limit: number, monthlyPeriodId = period) => call('POST', '/api/budgets/category-budgets/upsert', { monthlyPeriodId, categoryId, initialAssignedLimit: limit })
const spend = (amount: number, categoryId = food, occurredAt = now.toISOString()) => call('POST', '/api/transactions', {
  monthlyPeriodId: period, financialAccountId: account, description: 'Gasto', totalAmount: amount, isInflow: false, occurredAt, categorySplits: [{ categoryId, allocatedAmount: amount }],
})
const receipt = (recipient: string, amount: number, occurredAt = now.toISOString(), categoryId = food) => call('POST', '/api/transactions/receipts', {
  monthlyPeriodId: period, financialAccountId: account, recipient, reason: 'Mercado', totalAmount: amount, occurredAt, categorySplits: [{ categoryId, allocatedAmount: amount }],
})
const board = (month = 12, year = 2026) => call('GET', `/api/budgets/periods/${year}/${month}/dashboard`)
const envelope = async (id: string) => (await board()).categoryBudgets.find((b: { categoryId: string }) => b.categoryId === id)
const fixed = (extra = {}) => call('POST', '/api/fixed-expenses', { name: 'Arriendo', amount: 880_000, dueDay: 15, categoryId: home, ...extra })
const list = (path: string) => call('GET', path)

beforeEach(async () => {
  now = new Date('2026-12-10T15:00:00Z')
  db = await Db.open(memory(), () => now)
  account = (await call('POST', '/api/catalogs/accounts', { accountTypeId: 'DIGITAL_WALLET', institutionId: 'nequi', name: 'Nequi', initialBalance: 100_000 })).id
  const categories = await list('/api/budgets/categories')
  food = categories.find((c: { name: string }) => c.name === 'Alimentación').id
  home = categories.find((c: { name: string }) => c.name === 'Vivienda').id
  period = (await board()).periodId
  await budget(food, 1_100_000)
  await budget(home, 1_100_000)
})

describe('mes nuevo', () => {
  it('copia sobres e ingresos del último mes con sobres, sin repetir los que ya existen', async () => {
    await call('POST', '/api/budgets/periods/incomes', { monthlyPeriodId: period, targetAccountId: account, sourceName: 'Salario', expectedAmount: 3_000_000, expectedDay: 30 })
    const income = (await list(`/api/budgets/periods/${period}/incomes`))[0]
    await call('PATCH', `/api/budgets/periods/incomes/${income.id}/confirm`)
    expect(await list(`/api/budgets/periods/${period}/copy-source`)).toBeNull()

    now = new Date('2027-01-03T15:00:00Z')
    const january = (await board(1, 2027)).periodId
    expect(await list(`/api/budgets/periods/${january}/copy-source`)).toMatchObject({ year: 2026, month: 12, envelopes: 2, totalAssigned: 2_200_000, incomes: 1 })
    await budget(food, 500_000, january)
    const copied = await call('POST', '/api/budgets/periods/copy', { monthlyPeriodId: january })
    expect(copied).toMatchObject({ totalExpectedIncome: 3_000_000, totalAssignedToBudgets: 1_600_000 })
    expect((await list(`/api/budgets/periods/${january}/incomes`))[0].isConfirmed).toBe(false)
    await call('POST', '/api/budgets/periods/copy', { monthlyPeriodId: january })
    expect((await board(1, 2027)).categoryBudgets).toHaveLength(2)
    expect((await board()).totalAssignedToBudgets).toBe(2_200_000)
    expect((await list('/api/budgets/periods')).map((p: { month: number }) => p.month)).toEqual([1, 12])
  })
})

describe('editar y borrar', () => {
  it('corrige monto, sobre y fecha conservando el mismo movimiento', async () => {
    const t = await receipt('Juan Pérez', 40_000)
    const edited = await call('PUT', `/api/transactions/${t.id}`, { description: 'Juan P.', reason: '', totalAmount: 50_000, categoryId: home, occurredAt: '2026-11-20T15:00:00Z' })
    expect(edited).toMatchObject({ id: t.id, recipient: 'Juan P.', reason: null, totalAmount: 50_000, source: 'receipt' })
    expect(await list(`/api/transactions/periods/${period}`)).toHaveLength(0)
    expect((await envelope(food)).spentAmount).toBe(0)
    const november = (await list('/api/budgets/periods')).find((p: { month: number }) => p.month === 11)
    expect(await list(`/api/transactions/periods/${november.id}`)).toHaveLength(1)
  })
  it('si la corrección no cabe en el sobre, no cambia nada', async () => {
    const t = await spend(40_000)
    expect(await fails(call('PUT', `/api/transactions/${t.id}`, { totalAmount: 1_200_000 }))).toContain('supera el presupuesto')
    expect((await envelope(food)).spentAmount).toBe(40_000)
    await call('PUT', `/api/transactions/${t.id}`, { totalAmount: 1_100_000 }) // its own amount does not count twice
    expect((await envelope(food)).spentAmount).toBe(1_100_000)
  })
  it('una cuota corregida o borrada vuelve a quedar pendiente', async () => {
    const d = await call('POST', '/api/debts-and-goals/debts', { debtTypeId: 'PERSONAL_LOAN', creditorName: 'Banco', principalAmount: 200_000, interestRateMonthly: 0, totalInstallments: 2, firstInstallmentDueDate: '2026-12-20' })
    const t = await call('POST', '/api/transactions', { monthlyPeriodId: period, financialAccountId: account, description: 'Cuota', totalAmount: 100_000, isInflow: false, debtInstallmentId: d.installments[0].id })
    const paid = async () => (await list(`/api/debts-and-goals/debts/${d.id}`)).paidInstallmentsCount
    expect(await paid()).toBe(1)
    await call('PUT', `/api/transactions/${t.id}`, { totalAmount: 60_000 })
    expect(await paid()).toBe(0)
    await call('PUT', `/api/transactions/${t.id}`, { totalAmount: 100_000 })
    expect(await paid()).toBe(1)
    await call('DELETE', `/api/transactions/${t.id}`)
    expect(await paid()).toBe(0)
  })
  it('cuentas: cambia el saldo de hoy y no borra las que tienen movimientos', async () => {
    const t = await spend(30_000)
    const body = { name: 'Mi Nequi', accountTypeId: 'DIGITAL_WALLET', institutionId: 'nequi' }
    expect(await call('PUT', `/api/catalogs/accounts/${account}`, { ...body, currentBalance: 500_000 })).toMatchObject({ name: 'Mi Nequi', currentBalance: 500_000 })
    expect(await call('PUT', `/api/catalogs/accounts/${account}`, body)).toMatchObject({ currentBalance: 500_000 })
    expect(await fails(call('DELETE', `/api/catalogs/accounts/${account}`))).toContain('no se puede eliminar')
    await call('DELETE', `/api/transactions/${t.id}`)
    await call('DELETE', `/api/catalogs/accounts/${account}`)
    expect(await list('/api/catalogs/accounts')).toHaveLength(0)
  })
  it('categorías, ingresos y sobres', async () => {
    expect(await fails(call('DELETE', `/api/budgets/categories/${food}`))).toContain('no se puede eliminar')
    expect(await fails(call('PUT', `/api/budgets/categories/${food}`, { name: 'vivienda', categoryGroupId: 'needs' }))).toContain('Ya existe')
    await call('PUT', `/api/budgets/categories/${food}`, { name: 'Mercado', categoryGroupId: 'needs' })
    expect((await envelope(food)).categoryName).toBe('Mercado')
    await spend(1_000)
    expect(await fails(call('DELETE', `/api/budgets/category-budgets/${(await envelope(food)).categoryBudgetId}`))).toContain('ya tiene movimientos')
    await call('DELETE', `/api/budgets/category-budgets/${(await envelope(home)).categoryBudgetId}`)
    await call('DELETE', `/api/budgets/categories/${home}`)
    expect((await board()).categoryBudgets).toHaveLength(1)
  })
})

describe('gastos fijos', () => {
  it('se apartan solos y pagarlos no cambia lo que puedes gastar hoy', async () => {
    const before = (await board()).dailyStatus // 2.200.000 / 22 days
    expect(before.safeToSpendToday).toBe(100_000)
    const f = await fixed()
    expect((await board()).dailyStatus).toMatchObject({ safeToSpendToday: 60_000, spentToday: 0, reservedForFixedExpenses: 880_000 })
    expect(await envelope(home)).toMatchObject({ availableAmount: 220_000, semaphoreStatus: 'GREEN' })
    await call('POST', `/api/fixed-expenses/${f.id}/pay`, { financialAccountId: account })
    expect((await board()).dailyStatus).toMatchObject({ safeToSpendToday: 60_000, spentToday: 0, remainingToday: 60_000, reservedForFixedExpenses: 0 })
    expect(await envelope(home)).toMatchObject({ availableAmount: 220_000, spentAmount: 880_000 })
    expect(await fails(call('POST', `/api/fixed-expenses/${f.id}/pay`, { financialAccountId: account }))).toContain('ya está pagado')
  })
  it('reconoce el pago del mismo monto y sobre, y se puede desmarcar', async () => {
    const f = await fixed()
    await spend(880_000, food, '2026-12-09T15:00:00Z')
    expect((await list('/api/fixed-expenses')).items[0].status).toBe('PENDING')
    const t = await receipt('Doña Marta', 880_000, now.toISOString(), home)
    expect(t.linkedTo).toBe('fixed')
    expect(await list('/api/fixed-expenses')).toMatchObject({ pendingCount: 0, pendingTotal: 0 })
    await call('POST', `/api/fixed-expenses/${f.id}/unlink`)
    expect((await list('/api/fixed-expenses')).pendingTotal).toBe(880_000)
  })
  it('vuelve cada mes, respeta los meses cortos y «ya lo pagué»', async () => {
    await fixed({ dueDay: 31, skipThisMonth: true })
    expect((await list('/api/fixed-expenses')).items[0]).toMatchObject({ status: 'SKIPPED', dueDate: '2026-12-31' })
    now = new Date('2027-02-10T15:00:00Z')
    expect((await list('/api/fixed-expenses')).items[0]).toMatchObject({ status: 'PENDING', dueDate: '2027-02-28' })
  })
})

describe('me deben', () => {
  it('descuenta los abonos y no toca los sobres', async () => {
    const l = await call('POST', '/api/loans', { person: 'Ana', amount: 100_000, reason: 'Almuerzo', lentOn: '2026-12-01', dueDate: '2026-12-09' })
    expect(l).toMatchObject({ owed: 100_000, isOverdue: true })
    expect(await call('POST', `/api/loans/${l.id}/payments`, { amount: 40_000 })).toMatchObject({ owed: 60_000, paid: 40_000 })
    expect(await fails(call('POST', `/api/loans/${l.id}/payments`, { amount: 60_001 }))).toContain('mayor')
    expect(await fails(call('PUT', `/api/loans/${l.id}`, { person: 'Ana', amount: 30_000, lentOn: '2026-12-01' }))).toContain('menor')
    const done = await call('POST', `/api/loans/${l.id}/payments`, { amount: 60_000 })
    expect(done).toMatchObject({ owed: 0, isOverdue: false })
    expect(await list('/api/loans')).toMatchObject({ totalOwed: 0, openCount: 0 })
    expect(await call('DELETE', `/api/loans/${l.id}/payments/${done.payments[0].id}`)).toMatchObject({ payments: { length: 1 } })
    expect((await board()).dailyStatus.safeToSpendToday).toBe(100_000)
  })
})

describe('personas y reporte', () => {
  it('recuerda el último sobre de cada persona', async () => {
    await receipt('Juan Pérez', 10_000, '2026-12-01T15:00:00Z', home)
    await receipt('JUAN PÉREZ', 20_000, '2026-12-05T15:00:00Z', food)
    expect(await list('/api/transactions/people')).toEqual([{ name: 'JUAN PÉREZ', categoryId: food }])
  })
  it('compara con el mes anterior hasta el mismo día y exporta', async () => {
    await receipt('Tienda (Ñandú) & Cía', 30_000, '2026-11-08T15:00:00Z')
    await receipt('Tienda (Ñandú) & Cía', 70_000, '2026-11-25T15:00:00Z')
    await receipt('Tienda (Ñandú) & Cía', 45_900, '2026-12-08T15:00:00Z')
    await spend(20_000, home)
    const r = await list(`/api/budgets/periods/${period}/report`)
    expect(r).toMatchObject({ spent: 65_900, previousSpent: 30_000, untilDay: 10, people: [{ total: 45_900, count: 1 }] })
    expect(r.categories.map((c: { spent: number; previousSpent: number }) => [c.spent, c.previousSpent])).toEqual([[45_900, 30_000], [20_000, 0]])
    now = new Date('2027-01-05T15:00:00Z')
    expect(await list(`/api/budgets/periods/${period}/report`)).toMatchObject({ previousSpent: 100_000, untilDay: null })

    const many = { ...r, movements: Array.from({ length: 90 }, () => r.movements).flat() }
    const pdf = reportToPdf(many), xlsx = reportToXlsx(many)
    expect(new TextDecoder('latin1').decode(pdf.slice(0, 8))).toBe('%PDF-1.4')
    expect([...xlsx.slice(0, 2)]).toEqual([0x50, 0x4b])
  })
})

describe('recordatorios y widget', () => {
  const plan = async (lastBackup: string | null = '2026-12-09T15:00:00Z', settings = {}) => (await db.run((tx) => reminders(tx, { ...DEFAULT_REMINDERS, ...settings }, lastBackup))).result
  it('avisa 2 días antes y el mismo día, y calla lo pagado', async () => {
    const f = await fixed()
    const days = async () => (await plan()).filter((r) => r.path === '/fixed').map((r) => r.at)
    expect(await days()).toEqual(['2026-12-13T14:00:00.000Z', '2026-12-15T14:00:00.000Z', '2027-01-13T14:00:00.000Z', '2027-01-15T14:00:00.000Z'])
    await call('POST', `/api/fixed-expenses/${f.id}/pay`, { financialAccountId: account })
    expect(await days()).toEqual(['2027-01-13T14:00:00.000Z', '2027-01-15T14:00:00.000Z'])
    expect((await plan(undefined, { fixed: false })).filter((r) => r.path === '/fixed')).toEqual([])
  })
  it('la copia atrasada cae siempre en el mismo domingo', async () => {
    const at = async () => (await plan('2026-10-01T15:00:00Z')).find((r) => r.path === '/settings/backup')?.at
    expect(await at()).toBe('2026-12-13T14:00:00.000Z')
    now = new Date('2026-12-12T15:00:00Z')
    expect(await at()).toBe('2026-12-13T14:00:00.000Z')
  })
  it('sobre casi vacío: avisa mañana y sin montos', async () => {
    await spend(1_000_000)
    const r = (await plan()).find((x) => x.path === '/budget')
    expect(r).toMatchObject({ title: 'Un sobre está casi vacío', body: 'Alimentación.', at: '2026-12-11T14:00:00.000Z' })
  })
  it('el widget reparte lo que queda entre los días que faltan', async () => {
    await spend(100_000)
    const { result } = await db.run(widgetDays)
    expect(result).toHaveLength(22)
    expect(result[0]).toEqual({ day: '2026-12-10', amount: 0 })
    expect(result[1]).toEqual({ day: '2026-12-11', amount: 100_000 })
  })
})

it('la copia de seguridad incluye gastos fijos y préstamos, y acepta copias viejas', async () => {
  await fixed()
  await call('POST', '/api/loans', { person: 'Ana', amount: 1_000, lentOn: '2026-12-01' })
  const backup = await parseBackup(await createBackup(db, now))
  expect([backup.data.fixedExpenses.length, backup.data.loans.length]).toEqual([1, 1])
  delete backup.data.fixedExpenses; delete backup.data.loans
  await db.import(backup.data)
  expect((await list('/api/loans')).items).toEqual([])
  expect((await board()).categoryBudgets).toHaveLength(2)
})
