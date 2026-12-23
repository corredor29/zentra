import type { DailySnapshot, IncomeItem, MonthlyPeriod } from '../types'
import type { BudgetReallocationResponse, CategoryBudgetStatusResponse, MonthlyPeriodDashboardResponse, PendingMobileSummary, ReassignInput } from '../types'

// Values copied from the API contract shape; statuses/percentages are "API output", not computed here.
const initialDashboard: MonthlyPeriodDashboardResponse = {
  periodId: 'per_2026_11',
  year: 2026,
  month: 11,
  totalExpectedIncome: 6_200_000,
  totalAssignedToBudgets: 6_020_000,
  totalDebtInstallmentsThisMonth: 0,
  totalSavingsGoalsThisMonth: 0,
  unassignedFreeCashFlow: 180_000,
  dailyStatus: {
    monthlyPeriodId: 'per_2026_11',
    date: '2026-11-02',
    safeToSpendToday: 72_000,
    spentToday: 33_600,
    remainingToday: 38_400,
    remainingDaysInMonth: 28,
    totalVariableBudgetRemaining: 2_016_000,
    totalCommittedInWeek: 12_000,
    pendingUnreconciledAmount: 46_900,
  },
  categoryBudgets: [
    { categoryBudgetId: 'cb_1', categoryId: 'cat_market', categoryName: 'Mercado', colorHex: '#16A34A', iconName: 'cart', initialAssignedLimit: 900_000, netReallocatedAmount: 0, effectiveLimit: 900_000, spentAmount: 612_000, committedInPlannerAmount: 0, availableAmount: 288_000, consumedPercentage: 68, alertThresholdPercent: 80, semaphoreStatus: 'GREEN' },
    { categoryBudgetId: 'cb_2', categoryId: 'cat_transport', categoryName: 'Transporte', colorHex: '#2563EB', iconName: 'bus', initialAssignedLimit: 350_000, netReallocatedAmount: 0, effectiveLimit: 350_000, spentAmount: 289_000, committedInPlannerAmount: 12_000, availableAmount: 49_000, consumedPercentage: 86, alertThresholdPercent: 80, semaphoreStatus: 'YELLOW' },
    { categoryBudgetId: 'cb_3', categoryId: 'cat_restaurants', categoryName: 'Restaurantes', colorHex: '#DC2626', iconName: 'utensils', initialAssignedLimit: 250_000, netReallocatedAmount: 0, effectiveLimit: 250_000, spentAmount: 268_000, committedInPlannerAmount: 0, availableAmount: -18_000, consumedPercentage: 107.2, alertThresholdPercent: 80, semaphoreStatus: 'RED' },
    { categoryBudgetId: 'cb_4', categoryId: 'cat_utilities', categoryName: 'Servicios', colorHex: '#CA8A04', iconName: 'bulb', initialAssignedLimit: 420_000, netReallocatedAmount: 0, effectiveLimit: 420_000, spentAmount: 280_000, committedInPlannerAmount: 0, availableAmount: 140_000, consumedPercentage: 66.67, alertThresholdPercent: 80, semaphoreStatus: 'GREEN' },
  ],
}

export const mockPendingMobile: PendingMobileSummary = { count: 2, totalAmount: 46_900 }

// ---- In-memory mock "server" state -------------------------------------------------------
let store: MonthlyPeriodDashboardResponse = structuredClone(initialDashboard)

/** Read-only snapshot of the initial mock (for stories/tests). */
export const mockDashboard: MonthlyPeriodDashboardResponse = initialDashboard

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms))

export function fetchMockDashboard(delayMs = 400): Promise<MonthlyPeriodDashboardResponse> {
  return wait(delayMs).then(() => structuredClone(store))
}

export function resetMockDashboard() {
  store = structuredClone(initialDashboard)
}

export class InsufficientFundsError extends Error {
  constructor() {
    super('Fondos insuficientes en la categoría de origen.')
    this.name = 'InsufficientFundsError'
  }
}

/**
 * SIMULATES THE BACKEND. The status/percentage recalculation below stands in for the API's
 * own logic (round((spent+committed)/limit*100,2); RED ≥100, YELLOW ≥ threshold). UI code must
 * never do this — it only renders what the "API" returns.
 */
function serverRecalc(c: CategoryBudgetStatusResponse): CategoryBudgetStatusResponse {
  const effectiveLimit = Math.max(0, c.initialAssignedLimit + c.netReallocatedAmount)
  const consumed = c.spentAmount + c.committedInPlannerAmount
  const consumedPercentage = effectiveLimit === 0 ? (consumed > 0 ? 100 : 0) : Math.round((consumed / effectiveLimit) * 10000) / 100
  const threshold = c.alertThresholdPercent ?? 80
  const semaphoreStatus = consumedPercentage >= 100 ? 'RED' : consumedPercentage >= threshold ? 'YELLOW' : 'GREEN'
  return { ...c, effectiveLimit, availableAmount: effectiveLimit - consumed, consumedPercentage, semaphoreStatus }
}

export async function mockReassignBudget({ fromId, toId, movedAmount }: ReassignInput): Promise<BudgetReallocationResponse> {
  await wait(500)
  const from = store.categoryBudgets.find((c) => c.categoryBudgetId === fromId)
  const to = store.categoryBudgets.find((c) => c.categoryBudgetId === toId)
  if (!from || !to || fromId === toId) throw new Error('Categorías inválidas.')
  if (!(movedAmount > 0)) throw new Error('El monto debe ser mayor a 0.')
  if (movedAmount > from.availableAmount) throw new InsufficientFundsError()

  const nextFrom = serverRecalc({ ...from, netReallocatedAmount: from.netReallocatedAmount - movedAmount })
  const nextTo = serverRecalc({ ...to, netReallocatedAmount: to.netReallocatedAmount + movedAmount })
  store = {
    ...store,
    categoryBudgets: store.categoryBudgets.map((c) => (c.categoryBudgetId === fromId ? nextFrom : c.categoryBudgetId === toId ? nextTo : c)),
  }
  return { reallocationId: `re_${Date.now()}`, from: structuredClone(nextFrom), to: structuredClone(nextTo) }
}

// ---- Period / incomes / snapshots (same in-memory store family) -------------------------------

export const mockPeriod: MonthlyPeriod = {
  id: 'per_2026_11', month: 11, year: 2026, startDate: '2026-11-01', endDate: '2026-11-30', status: 'OPEN',
}

let incomes: IncomeItem[] = [
  { id: 'inc_1', source: 'Salario', amount: 5_400_000, date: '2026-10-30', received: true },
  { id: 'inc_2', source: 'Freelance', amount: 800_000, date: '2026-11-15', received: false },
]

const snapshots: DailySnapshot[] = [
  { date: '2026-10-27', limit: 70_000, spent: 52_000 },
  { date: '2026-10-28', limit: 70_000, spent: 81_000 },
  { date: '2026-10-29', limit: 69_000, spent: 40_000 },
  { date: '2026-10-30', limit: 71_000, spent: 66_000 },
  { date: '2026-10-31', limit: 71_000, spent: 12_000 },
  { date: '2026-11-01', limit: 72_000, spent: 58_000 },
  { date: '2026-11-02', limit: 72_000, spent: 33_600 },
]

export const fetchMockPeriod = (delayMs = 300) => wait(delayMs).then(() => ({ ...mockPeriod }))
export const fetchMockIncomes = (delayMs = 300) => wait(delayMs).then(() => structuredClone(incomes))
export const fetchMockSnapshots = (delayMs = 300) => wait(delayMs).then(() => structuredClone(snapshots))

export async function fetchMockCategory(categoryId: string, delayMs = 300) {
  await wait(delayMs)
  return structuredClone(store.categoryBudgets.find((c) => c.categoryId === categoryId) ?? null)
}

export async function mockAddIncome(input: Omit<IncomeItem, 'id'>) {
  await wait(300)
  const item = { ...input, id: `inc_${Date.now()}` }
  incomes = [...incomes, item]
  // Backend would recompute TotalExpectedIncome / UnassignedFreeCashFlow.
  store = { ...store, totalExpectedIncome: store.totalExpectedIncome + item.amount, unassignedFreeCashFlow: store.unassignedFreeCashFlow + item.amount }
  return item
}

/** Mock upsert: create or replace a category budget limit for the period. */
export async function mockUpsertCategoryBudget(input: {
  categoryId: string
  initialAssignedLimit: number
  alertThresholdPercent?: number
  categoryName?: string
  colorHex?: string
  iconName?: string
}) {
  await wait(300)
  const existing = store.categoryBudgets.find((c) => c.categoryId === input.categoryId)
  const next = serverRecalc({
    categoryBudgetId: existing?.categoryBudgetId ?? `cb_${Date.now()}`,
    categoryId: input.categoryId,
    categoryName: input.categoryName ?? existing?.categoryName ?? 'Categoría',
    colorHex: input.colorHex ?? existing?.colorHex ?? '#16A34A',
    iconName: input.iconName ?? existing?.iconName ?? 'tag',
    initialAssignedLimit: input.initialAssignedLimit,
    netReallocatedAmount: existing?.netReallocatedAmount ?? 0,
    effectiveLimit: 0,
    spentAmount: existing?.spentAmount ?? 0,
    committedInPlannerAmount: existing?.committedInPlannerAmount ?? 0,
    availableAmount: 0,
    consumedPercentage: 0,
    alertThresholdPercent: input.alertThresholdPercent ?? existing?.alertThresholdPercent ?? 80,
    semaphoreStatus: 'GREEN',
  })
  const list = existing
    ? store.categoryBudgets.map((c) => (c.categoryId === input.categoryId ? next : c))
    : [...store.categoryBudgets, next]
  const totalAssigned = list.reduce((s, c) => s + c.effectiveLimit, 0)
  store = {
    ...store,
    categoryBudgets: list,
    totalAssignedToBudgets: totalAssigned,
    unassignedFreeCashFlow: store.totalExpectedIncome - totalAssigned - store.totalDebtInstallmentsThisMonth - store.totalSavingsGoalsThisMonth,
  }
  return structuredClone(next)
}

/** Mock: register spend in a category (server-side recalculation simulated). */
export async function mockRegisterSpend(categoryId: string, amount: number) {
  store = {
    ...store,
    categoryBudgets: store.categoryBudgets.map((c) => (c.categoryId === categoryId ? serverRecalc({ ...c, spentAmount: c.spentAmount + amount }) : c)),
    dailyStatus: { ...store.dailyStatus, spentToday: store.dailyStatus.spentToday + amount, remainingToday: store.dailyStatus.remainingToday - amount },
  }
}
