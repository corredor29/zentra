import { api } from '@/shared/api/http'
import { DEBT_PATHS } from '@/shared/api/paths'
import { useMocks } from '@/shared/lib/config'
import * as mock from './mockDebts'
import { withNextDue } from '../lib'
import type {
  AddSavingsGoalMilestoneRequest, CreateDebtRequest, CreateSavingsGoalRequest, CreditCardProfile, CreditCardProfileRequest,
  DebtSummary, DebtTypeCode, DebtTypeResponse, Installment, Milestone, SavingsGoal, TransactionDebtSettlementResponse, TransactionGoalDepositResponse,
} from '../types'

// Shapes per R2D2 Swagger 2026-11-02 (camelCase). Normalizers stay tolerant (PascalCase fallback, numeric coercion).
type Loose = Record<string, unknown>
const pick = (o: Loose, k: string) => o[k] ?? o[k.charAt(0).toUpperCase() + k.slice(1)]
const n = (o: Loose, k: string) => { const v = pick(o, k); return v == null ? undefined : Number(v) }
const s = (o: Loose, k: string) => { const v = pick(o, k); return v == null ? undefined : String(v) }
const b = (o: Loose, k: string) => Boolean(pick(o, k))
const date = (v?: string) => v?.slice(0, 10)
const arr = (v: unknown): Loose[] => (Array.isArray(v) ? v : [])

export const toInstallment = (o: Loose): Installment => ({
  id: s(o, 'id') ?? '', installmentNumber: n(o, 'installmentNumber') ?? 0, dueDate: date(s(o, 'dueDate')) ?? '',
  principalPortion: n(o, 'principalPortion') ?? 0, interestPortion: n(o, 'interestPortion') ?? 0,
  totalInstallmentAmount: n(o, 'totalInstallmentAmount') ?? 0, isPaid: b(o, 'isPaid'),
})
const toDebt = (o: Loose): DebtSummary => withNextDue({
  id: s(o, 'id') ?? '', creditorName: s(o, 'creditorName') ?? '', debtTypeCode: (s(o, 'debtTypeCode') ?? 'PERSONAL_LOAN').toUpperCase() as DebtTypeCode,
  principalAmount: n(o, 'principalAmount') ?? 0, remainingBalance: n(o, 'remainingBalance') ?? 0, interestRateMonthly: n(o, 'interestRateMonthly') ?? 0,
  totalInstallments: n(o, 'totalInstallments') ?? 0, paidInstallmentsCount: n(o, 'paidInstallmentsCount') ?? 0, isSettled: b(o, 'isSettled'),
  installments: arr(pick(o, 'installments')).map(toInstallment),
})
const toDebtType = (o: Loose): DebtTypeResponse => ({ id: s(o, 'id') ?? '', code: (s(o, 'code') ?? '') as DebtTypeCode, name: s(o, 'name') ?? '', requiresAmortizationSchedule: b(o, 'requiresAmortizationSchedule') })
const toCard = (o: Loose, debtId: string): CreditCardProfile => ({
  debtId: s(o, 'debtId') ?? debtId, financialAccountId: s(o, 'financialAccountId') ?? '', creditLimit: n(o, 'creditLimit') ?? 0,
  billingCutoffDay: n(o, 'billingCutoffDay') ?? 0, paymentDueDay: n(o, 'paymentDueDay') ?? 0,
})
const toMilestone = (m: Loose): Milestone => ({ id: s(m, 'id') ?? '', milestoneName: s(m, 'milestoneName') ?? '', targetAmount: n(m, 'targetAmount') ?? 0, isReached: b(m, 'isReached'), reachedAt: s(m, 'reachedAt') ?? null })
const toGoal = (o: Loose): SavingsGoal => ({
  id: s(o, 'id') ?? '', itemName: s(o, 'itemName') ?? '', holdingAccountName: s(o, 'holdingAccountName') ?? '',
  totalTargetCost: n(o, 'totalTargetCost') ?? 0, currentSavedAmount: n(o, 'currentSavedAmount') ?? 0, remainingAmount: n(o, 'remainingAmount') ?? 0,
  progressPercentage: n(o, 'progressPercentage') ?? 0, desiredPurchaseDate: date(s(o, 'desiredPurchaseDate')) ?? '', priorityOrder: n(o, 'priorityOrder') ?? 1,
  isAchieved: b(o, 'isAchieved'), milestones: arr(pick(o, 'milestones')).map(toMilestone),
})

const real = {
  listDebtTypes: async () => arr(await api.get<unknown>(DEBT_PATHS.debtTypes)).map(toDebtType),
  listDebts: async () => arr(await api.get<unknown>(DEBT_PATHS.debts)).map(toDebt),
  getDebt: async (id: string) => { const o = await api.get<Loose>(DEBT_PATHS.debt(id)); return o ? toDebt(o) : null },
  createDebt: async (body: CreateDebtRequest) => toDebt((await api.post<Loose>(DEBT_PATHS.debts, body)) ?? {}),
  settleDebt: async (id: string) => { await api.patch<void>(DEBT_PATHS.settleDebt(id)) },
  listInstallments: async (id: string) => arr(await api.get<unknown>(DEBT_PATHS.debtInstallments(id))).map(toInstallment),
  /** Real "abono": marks an installment paid. Money movement is recorded via transactions (settlements). */
  payInstallment: async (installmentId: string) => toInstallment((await api.patch<Loose>(DEBT_PATHS.payInstallment(installmentId))) ?? {}),
  listSettlements: async (installmentId: string) => arr(await api.get<unknown>(DEBT_PATHS.installmentSettlements(installmentId))) as unknown as TransactionDebtSettlementResponse[],
  getCreditCardProfile: async (id: string) => { const o = await api.get<Loose>(DEBT_PATHS.creditCardProfile(id)); return o ? toCard(o, id) : null },
  putCreditCardProfile: async (id: string, body: CreditCardProfileRequest) => { await api.put<unknown>(DEBT_PATHS.creditCardProfile(id), body) },
  listGoals: async () => arr(await api.get<unknown>(DEBT_PATHS.savingsGoals)).map(toGoal),
  getGoal: async (id: string) => { const o = await api.get<Loose>(DEBT_PATHS.savingsGoal(id)); return o ? toGoal(o) : null },
  createGoal: async (body: CreateSavingsGoalRequest) => toGoal((await api.post<Loose>(DEBT_PATHS.savingsGoals, body)) ?? {}),
  achieveGoal: async (id: string) => { await api.patch<void>(DEBT_PATHS.achieveGoal(id)) },
  listGoalDeposits: async (id: string) => arr(await api.get<unknown>(DEBT_PATHS.goalDeposits(id))) as unknown as TransactionGoalDepositResponse[],
  getGoalTotalSaved: async (id: string) => n((await api.get<Loose>(DEBT_PATHS.goalTotalSaved(id))) ?? {}, 'totalSaved') ?? 0,
  listGoalMilestones: async (id: string) => arr(await api.get<unknown>(DEBT_PATHS.goalMilestones(id))).map(toMilestone),
  addMilestone: async (body: AddSavingsGoalMilestoneRequest) => { await api.post<unknown>(DEBT_PATHS.addMilestone, body) },
  reachMilestone: async (milestoneId: string) => { await api.patch<unknown>(DEBT_PATHS.reachMilestone(milestoneId)) },
}

const mocked: typeof real = {
  ...real,
  listDebtTypes: mock.fetchMockDebtTypes, listDebts: mock.fetchMockDebts, getDebt: mock.fetchMockDebt, listInstallments: mock.fetchMockInstallments,
  payInstallment: mock.mockPayInstallment, getCreditCardProfile: mock.fetchMockCardProfile, listGoals: mock.fetchMockGoals, getGoal: mock.fetchMockGoal,
}

export const debtsApi: typeof real = useMocks ? mocked : real
