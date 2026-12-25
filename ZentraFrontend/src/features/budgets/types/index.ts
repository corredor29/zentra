import type { Health } from '@/shared/ui'

/** Mirrors backend DailySafeToSpendResponse (camelCase JSON). */
export interface DailySafeToSpendResponse {
  monthlyPeriodId: string
  date: string
  /** "Tope de hoy" — does NOT drop with today's spend. */
  safeToSpendToday: number
  /** Today's txs + today's unreconciled mobile captures. */
  spentToday: number
  /** Live number = safeToSpendToday − spentToday; may be negative. */
  remainingToday: number
  remainingDaysInMonth: number
  totalVariableBudgetRemaining: number
  totalCommittedInWeek: number
  /** Monthly expenses still to be paid. */
  reservedForFixedExpenses: number
  pendingUnreconciledAmount: number
}

export type SemaphoreStatus = Health

/** Mirrors backend CategoryBudgetStatusResponse. */
export interface CategoryBudgetStatusResponse {
  categoryBudgetId: string
  categoryId: string
  categoryName: string
  colorHex: string
  iconName: string
  initialAssignedLimit: number
  netReallocatedAmount: number
  effectiveLimit: number
  spentAmount: number
  committedInPlannerAmount: number
  reservedForFixedExpenses: number
  availableAmount: number
  consumedPercentage: number
  alertThresholdPercent?: number
  semaphoreStatus: SemaphoreStatus
}

/** Mirrors backend MonthlyPeriodDashboardResponse. */
export interface MonthlyPeriodDashboardResponse {
  periodId: string
  year: number
  month: number
  totalExpectedIncome: number
  totalAssignedToBudgets: number
  totalDebtInstallmentsThisMonth: number
  totalSavingsGoalsThisMonth: number
  unassignedFreeCashFlow: number
  dailyStatus: DailySafeToSpendResponse
  categoryBudgets: CategoryBudgetStatusResponse[]
}

/** Minimal pending mobile-capture summary for the home banner. */
export interface PendingMobileSummary {
  count: number
  totalAmount: number
}

/** POST /api/budgets/reallocations — same period only; movedAmount ≤ source available. */
export interface BudgetReallocationRequest {
  monthlyPeriodId: string
  fromCategoryBudgetId: string
  toCategoryBudgetId: string
  movedAmount: number
  reason: string
}

export interface BudgetReallocationResponse {
  reallocationId: string
  from: CategoryBudgetStatusResponse
  to: CategoryBudgetStatusResponse
}

/** UI-level payload emitted by ReassignBudgetSheet (ids = categoryBudgetId). */
export interface ReassignInput {
  fromId: string
  toId: string
  movedAmount: number
}

export interface ReassignTarget { id: string; name: string; deficit: number }
export interface ReassignSource { id: string; name: string; available: number }

export type PeriodStatus = 'OPEN' | 'CLOSED'

export interface MonthlyPeriod {
  id: string
  month: number
  year: number
  startDate: string
  endDate: string
  status: PeriodStatus
}

export interface IncomeItem {
  id: string
  source: string
  amount: number
  date: string
  day: number
  received: boolean
}

export interface DailySnapshot {
  date: string
  limit: number
  spent: number
}
