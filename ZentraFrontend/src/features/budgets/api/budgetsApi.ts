import { ApiError, api } from '@/shared/api/http'
import { ensureDefaultAccountId } from '@/shared/api/accounts'
import { BUDGET_PATHS } from '@/shared/api/paths'
import { sessionChanged } from '@/shared/api/tokenStore'
import { useMocks } from '@/shared/lib/config'
import * as mock from './mockDashboard'
import type {
  BudgetReallocationRequest, BudgetReallocationResponse, CategoryBudgetStatusResponse, DailySafeToSpendResponse, DailySnapshot, IncomeItem,
  MonthlyPeriod, MonthlyPeriodDashboardResponse, ReassignInput,
} from '../types'

/** Current year/month in the user's zone (backend uses IUserClock; Bogotá for now). */
export function currentYearMonth(now = new Date()) {
  const [y, m] = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Bogota', year: 'numeric', month: '2-digit' }).format(now).split('-')
  return { year: Number(y), month: Number(m) }
}

// ---- Server DTOs ---------------------------------------------------------------------------
/** POST /api/budgets/periods/open-or-get */
export interface OpenOrGetPeriodRequest { year: number; month: number; dailyMaxWorkMinutes?: number }

/** POST /api/budgets/periods/incomes */
export interface CreatePeriodIncomeRequest {
  monthlyPeriodId: string
  targetAccountId: string
  sourceName: string
  expectedAmount: number
  /** Day of month (1–31). */
  expectedDay: number
}

/** POST /api/budgets/category-budgets/upsert — body assumed from CategoryBudgetStatusResponse fields (pending swagger). */
export interface UpsertCategoryBudgetRequest {
  monthlyPeriodId: string
  categoryId: string
  initialAssignedLimit: number
  alertThresholdPercent?: number
}

/** PeriodIncomeSourceResponse — documented name; fields beyond the request are inferred. */
export interface PeriodIncomeSourceResponse {
  id: string
  monthlyPeriodId?: string
  targetAccountId?: string
  sourceName: string
  expectedAmount: number
  expectedDay: number
  isConfirmed?: boolean
  receivedAmount?: number | null
  receivedAt?: string | null
}

type Loose = Record<string, unknown>
const num = (o: Loose, ...k: string[]) => { for (const key of k) if (o[key] != null) return Number(o[key]); return 0 }

const pad = (n: number) => String(n).padStart(2, '0')
const lastDay = (y: number, m: number) => new Date(y, m, 0).getDate()

/** open-or-get returns the dashboard → derive the period (dashboard has no dates/status; current period is OPEN). */
const periodFromDashboard = (d: MonthlyPeriodDashboardResponse): MonthlyPeriod => ({
  id: d.periodId, year: d.year, month: d.month,
  startDate: `${d.year}-${pad(d.month)}-01`,
  endDate: `${d.year}-${pad(d.month)}-${pad(lastDay(d.year, d.month))}`,
  status: 'OPEN',
})

const toIncome = (o: PeriodIncomeSourceResponse & Loose, period: MonthlyPeriod): IncomeItem => {
  const day = Math.min(Math.max(1, o.expectedDay || 1), lastDay(period.year, period.month))
  return {
    id: String(o.id ?? o.incomeId ?? ''),
    source: o.sourceName ?? String(o.source ?? ''),
    amount: Number(o.receivedAmount ?? o.expectedAmount ?? 0),
    date: (o.receivedAt ?? `${period.year}-${pad(period.month)}-${pad(day)}`).slice(0, 10),
    received: Boolean(o.isConfirmed ?? o.isReceived ?? o.receivedAt),
  }
}

/** daily-snapshots → DailySafeToSpendResponse[] */
const toSnapshot = (o: DailySafeToSpendResponse & Loose): DailySnapshot => ({
  date: String(o.date ?? o.snapshotDate ?? '').slice(0, 10),
  limit: o.safeToSpendToday ?? num(o, 'limit'),
  spent: o.spentToday ?? num(o, 'spent'),
})

const toCategory = (o: Loose) => ({
  id: String(o.id ?? o.categoryId ?? ''),
  name: String(o.name ?? o.categoryName ?? ''),
  iconName: o.iconName != null ? String(o.iconName) : o.icon != null ? String(o.icon) : undefined,
  colorHex: o.colorHex != null ? String(o.colorHex) : o.color != null ? String(o.color) : undefined,
  groupId: o.categoryGroupId != null ? String(o.categoryGroupId) : o.groupId != null ? String(o.groupId) : undefined,
})

// ---- Real HTTP -----------------------------------------------------------------------------
let periodPromise: Promise<MonthlyPeriod> | null = null
// The cached period belongs to one user.
sessionChanged.on((s) => { if (!s) periodPromise = null })

const real = {
  /** Opens (or gets) the current month; response is MonthlyPeriodDashboardResponse (200/201). */
  openOrGetDashboard(dailyMaxWorkMinutes = 480): Promise<MonthlyPeriodDashboardResponse> {
    const body: OpenOrGetPeriodRequest = { ...currentYearMonth(), dailyMaxWorkMinutes }
    return api.post<MonthlyPeriodDashboardResponse>(BUDGET_PATHS.openOrGetPeriod, body).then((d) => {
      periodPromise = Promise.resolve(periodFromDashboard(d))
      return d
    })
  },
  getCurrentPeriod(): Promise<MonthlyPeriod> {
    periodPromise ??= real.openOrGetDashboard().then(periodFromDashboard)
      .catch((e) => { periodPromise = null; throw e })
    return periodPromise.then((p) => {
      const now = currentYearMonth()
      if (p.year === now.year && p.month === now.month) return p
      periodPromise = null // the app stayed open past the end of the month
      return real.openOrGetDashboard().then(periodFromDashboard)
    })
  },
  async getDashboard(): Promise<MonthlyPeriodDashboardResponse> {
    const { year, month } = currentYearMonth()
    const load = () => api.get<MonthlyPeriodDashboardResponse>(BUDGET_PATHS.dashboard(year, month))
    try { return await load() } catch (e) {
      // New user, or first visit of the month: the period does not exist until someone opens it.
      if (!(e instanceof ApiError) || e.status !== 404) throw e
      await real.getCurrentPeriod()
      return load()
    }
  },
  async getIncomes(): Promise<IncomeItem[]> {
    const p = await real.getCurrentPeriod()
    return (await api.get<(PeriodIncomeSourceResponse & Loose)[]>(BUDGET_PATHS.incomes(p.id))).map((o) => toIncome(o, p))
  },
  /** The form has no account picker: falls back to the default account. */
  async addIncome(input: Omit<IncomeItem, 'id'> & { targetAccountId?: string }): Promise<IncomeItem> {
    const p = await real.getCurrentPeriod()
    const targetAccountId = input.targetAccountId ?? await ensureDefaultAccountId()
    const body: CreatePeriodIncomeRequest = {
      monthlyPeriodId: p.id, targetAccountId, sourceName: input.source, expectedAmount: input.amount,
      expectedDay: Number(input.date.slice(8, 10)) || 1,
    }
    const res = await api.post<PeriodIncomeSourceResponse & Loose>(BUDGET_PATHS.createIncome, body)
    return res ? toIncome(res, p) : { ...input, id: `tmp_${Date.now()}` }
  },
  confirmIncome: (incomeId: string) => api.patch<void>(BUDGET_PATHS.confirmIncome(incomeId)),
  async getSnapshots(): Promise<DailySnapshot[]> {
    const p = await real.getCurrentPeriod()
    return (await api.get<(DailySafeToSpendResponse & Loose)[]>(BUDGET_PATHS.dailySnapshots(p.id))).map(toSnapshot)
  },
  async recalculateSnapshots(): Promise<void> {
    const p = await real.getCurrentPeriod()
    await api.post<unknown>(BUDGET_PATHS.recalculateDailySnapshots(p.id))
  },
  async getCategory(categoryId: string): Promise<CategoryBudgetStatusResponse | null> {
    const p = await real.getCurrentPeriod()
    const list = await api.get<CategoryBudgetStatusResponse[]>(BUDGET_PATHS.categoryBudgets(p.id))
    return list.find((c) => c.categoryId === categoryId || c.categoryBudgetId === categoryId) ?? null
  },
  /** GET /api/budgets/categories — active categories for the signed-in user. */
  async listCategories() {
    const raw = await api.get<unknown>(BUDGET_PATHS.categories)
    const list = Array.isArray(raw) ? raw : Array.isArray((raw as Loose)?.items) ? ((raw as Loose).items as Loose[]) : []
    return (list as Loose[]).map(toCategory)
  },
  /** POST /api/budgets/categories */
  async createCategory(input: { categoryGroupId: string; name: string; colorHex?: string; iconName?: string }) {
    const body = {
      categoryGroupId: input.categoryGroupId,
      name: input.name,
      colorHex: input.colorHex ?? '#16A34A',
      iconName: input.iconName ?? 'tag',
    }
    const res = await api.post<Loose>(BUDGET_PATHS.categories, body)
    return toCategory(res as Loose)
  },
  /**
   * Upsert a category budget for the current period.
   */
  async upsertCategoryBudget(input: Omit<UpsertCategoryBudgetRequest, 'monthlyPeriodId'>): Promise<CategoryBudgetStatusResponse> {
    const p = await real.getCurrentPeriod()
    const body: UpsertCategoryBudgetRequest = {
      monthlyPeriodId: p.id,
      categoryId: input.categoryId,
      initialAssignedLimit: input.initialAssignedLimit,
      alertThresholdPercent: input.alertThresholdPercent ?? 80,
    }
    return api.post<CategoryBudgetStatusResponse>(BUDGET_PATHS.upsertCategoryBudget, body)
  },
  async reassign(input: ReassignInput): Promise<BudgetReallocationResponse> {
    const p = await real.getCurrentPeriod()
    const body: BudgetReallocationRequest = {
      monthlyPeriodId: p.id, fromCategoryBudgetId: input.fromId, toCategoryBudgetId: input.toId, movedAmount: input.movedAmount,
      reason: 'Cubrir sobregiro',
    }
    return api.post<BudgetReallocationResponse>(BUDGET_PATHS.reallocations, body)
  },
}

// ---- Mock ----------------------------------------------------------------------------------
const mocked = {
  openOrGetDashboard: () => mock.fetchMockDashboard(),
  getCurrentPeriod: () => mock.fetchMockPeriod(),
  recalculateSnapshots: async () => undefined,
  getDashboard: () => mock.fetchMockDashboard(),
  getIncomes: () => mock.fetchMockIncomes(),
  addIncome: ({ targetAccountId: _t, ...input }: Omit<IncomeItem, 'id'> & { targetAccountId?: string }) => mock.mockAddIncome(input),
  confirmIncome: async () => undefined,
  getSnapshots: () => mock.fetchMockSnapshots(),
  getCategory: (id: string) => mock.fetchMockCategory(id),
  listCategories: async () => (await mock.fetchMockDashboard()).categoryBudgets.map((c) => ({
    id: c.categoryId, name: c.categoryName, iconName: c.iconName, colorHex: c.colorHex, groupId: undefined as string | undefined,
  })),
  createCategory: async (input: { categoryGroupId: string; name: string; colorHex?: string; iconName?: string }) => ({
    id: 'cat_' + String(Date.now()), name: input.name, iconName: input.iconName ?? 'tag', colorHex: input.colorHex ?? '#16A34A', groupId: input.categoryGroupId,
  }),
  upsertCategoryBudget: (input: Omit<UpsertCategoryBudgetRequest, 'monthlyPeriodId'>) => mock.mockUpsertCategoryBudget(input),
  reassign: (input: ReassignInput) => mock.mockReassignBudget(input),
}

export const budgetsApi: typeof real = useMocks ? mocked : real
