/** Addresses the screens use. src/local/router.ts answers them. */
export const NOTICE_PATHS = {
  unread: '/api/auth/notifications/unread',
  read: (id: string) => `/api/auth/notifications/${id}/read`,
} as const

export const FIXED_PATHS = {
  all: '/api/fixed-expenses',
  one: (id: string) => `/api/fixed-expenses/${id}`,
  pay: (id: string) => `/api/fixed-expenses/${id}/pay`,
  unlink: (id: string) => `/api/fixed-expenses/${id}/unlink`,
} as const

export const LOAN_PATHS = {
  all: '/api/loans',
  one: (id: string) => `/api/loans/${id}`,
  payments: (id: string) => `/api/loans/${id}/payments`,
  payment: (id: string, paymentId: string) => `/api/loans/${id}/payments/${paymentId}`,
} as const

export const BUDGET_PATHS = {
  periods: '/api/budgets/periods',
  copySource: (periodId: string) => `/api/budgets/periods/${periodId}/copy-source`,
  copy: '/api/budgets/periods/copy',
  report: (periodId: string) => `/api/budgets/periods/${periodId}/report`,
  income: (incomeId: string) => `/api/budgets/periods/incomes/${incomeId}`,
  category: (id: string) => `/api/budgets/categories/${id}`,
  openOrGetPeriod: '/api/budgets/periods/open-or-get', // POST { year, month, dailyMaxWorkMinutes? } → 200/201 MonthlyPeriodDashboardResponse
  dashboard: (year: number, month: number) => `/api/budgets/periods/${year}/${month}/dashboard`,
  incomes: (periodId: string) => `/api/budgets/periods/${periodId}/incomes`,
  createIncome: '/api/budgets/periods/incomes',
  confirmIncome: (incomeId: string) => `/api/budgets/periods/incomes/${incomeId}/confirm`,
  categoryBudgets: (periodId: string) => `/api/budgets/periods/${periodId}/category-budgets`,
  upsertCategoryBudget: '/api/budgets/category-budgets/upsert',
  categoryBudget: (id: string) => `/api/budgets/category-budgets/${id}`,
  reallocations: '/api/budgets/reallocations',
  periodReallocations: (periodId: string) => `/api/budgets/periods/${periodId}/reallocations`,
  dailySnapshots: (periodId: string) => `/api/budgets/periods/${periodId}/daily-snapshots`, // → DailySafeToSpendResponse[]
  // Recalculate endpoint confirmed to exist; exact route follows REST style under the period.
  recalculateDailySnapshots: (periodId: string) => `/api/budgets/periods/${periodId}/daily-snapshots/recalculate`,
  categories: '/api/budgets/categories', // TODO(swagger): prefix-only in BACKEND.md
} as const

export const TRANSACTION_PATHS = {
  byPeriod: (periodId: string) => `/api/transactions/periods/${periodId}`,
  create: '/api/transactions', // CreateTransactionRequest → TransactionResponse
  receipts: '/api/transactions/receipts',
  people: '/api/transactions/people',
  byId: (transactionId: string) => `/api/transactions/${transactionId}`,
  pendingMobile: '/api/transactions/mobile-notifications/pending',
  reconcileMobile: '/api/transactions/mobile-notifications/reconcile',
  mobileNotification: (id: string) => `/api/transactions/mobile-notifications/${id}`,
} as const

export const CATALOG_PATHS = {
  accounts: '/api/catalogs/accounts', // GET list / POST create → FinancialAccountResponse
  account: (id: string) => `/api/catalogs/accounts/${id}`, // GET / DELETE
  accountTypes: '/api/catalogs/account-types', // TODO(swagger) GET → AccountTypeResponse[] (shape assumed)
  institutions: '/api/catalogs/institutions', // TODO(swagger) GET → InstitutionResponse[] (assumed)
  categoryGroups: '/api/catalogs/category-groups', // TODO(swagger) GET → CategoryGroupResponse[] with nested categories (assumed)
  merchant: (id: string) => `/api/catalogs/merchants/${id}`,
  merchants: '/api/catalogs/merchants', // TODO(swagger) GET → MerchantResponse[] (assumed)
} as const

export const PRODUCTIVITY_PATHS = {
  backlog: '/api/productivity/backlog',
  createActivity: '/api/productivity/activities',
  activity: (activityId: string) => `/api/productivity/activities/${activityId}`, // DELETE
  toBacklog: (activityId: string) => `/api/productivity/planner/activities/${activityId}/to-backlog`, // PATCH
  completeActivity: '/api/productivity/activities/complete',
  planner: (weekMondayDate: string) => `/api/productivity/planner/${weekMondayDate}`,
  schedule: '/api/productivity/planner/schedule', // POST { activityId, weekMondayDate, dayOfWeek 1–7 (Mon=1), listSortOrder, specificStartTime? }
} as const

/** Debts & goals — R2D2 Swagger 2026-11-02 (`api/debts-and-goals`, JWT). Extra-payment / payoff endpoints do NOT exist. */
const DG = '/api/debts-and-goals'
export const DEBT_PATHS = {
  debtTypes: `${DG}/debt-types`, // GET → DebtTypeResponse[]
  debtType: (id: string) => `${DG}/debt-types/${id}`,
  debtTypeByCode: (code: string) => `${DG}/debt-types/by-code/${code}`,
  debts: `${DG}/debts`, // GET → DebtSummaryResponse[] (active) · POST CreateDebtRequest → DebtSummaryResponse
  debt: (debtId: string) => `${DG}/debts/${debtId}`, // GET → DebtSummaryResponse (with installments[])
  settleDebt: (debtId: string) => `${DG}/debts/${debtId}/settle`, // PATCH → 204
  debtInstallments: (debtId: string) => `${DG}/debts/${debtId}/installments`, // GET → DebtInstallmentResponse[]
  creditCardProfile: (debtId: string) => `${DG}/debts/${debtId}/credit-card-profile`, // GET → CreditCardProfileResponse · PUT CreditCardProfileRequest
  accountCreditCardProfile: (accountId: string) => `${DG}/accounts/${accountId}/credit-card-profile`, // GET
  unpaidInstallments: (year: number, month: number) => `${DG}/installments/unpaid/${year}/${month}`, // GET
  payInstallment: (installmentId: string) => `${DG}/installments/${installmentId}/pay`, // PATCH → DebtInstallmentResponse
  installmentSettlements: (installmentId: string) => `${DG}/installments/${installmentId}/settlements`, // GET → TransactionDebtSettlementResponse[]
  savingsGoals: `${DG}/savings-goals`, // GET → SavingsGoalResponse[] · POST CreateSavingsGoalRequest
  savingsGoal: (goalId: string) => `${DG}/savings-goals/${goalId}`,
  achieveGoal: (goalId: string) => `${DG}/savings-goals/${goalId}/achieve`, // PATCH → 204
  goalDeposits: (goalId: string) => `${DG}/savings-goals/${goalId}/deposits`, // GET → TransactionGoalDepositResponse[]
  goalTotalSaved: (goalId: string) => `${DG}/savings-goals/${goalId}/total-saved`, // GET → { totalSaved }
  goalMilestones: (goalId: string) => `${DG}/savings-goals/${goalId}/milestones`, // GET → SavingsGoalMilestoneResponse[]
  addMilestone: `${DG}/savings-goals/milestones`, // POST AddSavingsGoalMilestoneRequest
  reachMilestone: (milestoneId: string) => `${DG}/savings-goals/milestones/${milestoneId}/reach`, // PATCH
} as const

/** Simulations — R2D2 Swagger 2026-11-02. No payoff (snowball/avalanche) nor extra-payment endpoint exists. */
export const SIMULATION_PATHS = {
  purchase: '/api/simulations/purchase', // POST
  categoryCutsCalculate: '/api/simulations/category-cuts/calculate', // POST — not consumed yet
  period: (periodId: string) => `/api/simulations/periods/${periodId}`, // GET — not consumed yet
  scenarioCategoryCuts: (scenarioId: string) => `/api/simulations/${scenarioId}/category-cuts`, // GET
  scenarioParameters: (scenarioId: string) => `/api/simulations/${scenarioId}/parameters`, // GET
  scenario: (scenarioId: string) => `/api/simulations/${scenarioId}`, // DELETE
} as const
