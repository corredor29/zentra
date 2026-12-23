import type { CreditCardProfile, DebtInstallmentResponse, DebtSummary, DebtSummaryResponse, DebtTypeResponse, SavingsGoal } from '../types'
import { withNextDue } from '../lib'

const wait = <T,>(v: T) => new Promise<T>((r) => setTimeout(() => r(structuredClone(v)), 200))
const addMonths = (iso: string, k: number) => { const d = new Date(`${iso}T12:00:00`); d.setMonth(d.getMonth() + k); return d.toISOString().slice(0, 10) }
/** Flat mock schedule (display only, not real amortization). */
function schedule(id: string, total: number, paid: number, firstDue: string, amount: number): DebtInstallmentResponse[] {
  return Array.from({ length: total }, (_, k) => ({
    id: `${id}_i${k + 1}`, installmentNumber: k + 1, dueDate: addMonths(firstDue, k),
    principalPortion: Math.round(amount * 0.78), interestPortion: Math.round(amount * 0.22), totalInstallmentAmount: amount, isPaid: k < paid,
  }))
}

export const mockDebtTypes: DebtTypeResponse[] = [
  { id: 'dt_cc', code: 'CREDIT_CARD', name: 'Tarjeta de Crédito', requiresAmortizationSchedule: true },
  { id: 'dt_fi', code: 'FREE_INVESTMENT', name: 'Libre inversión', requiresAmortizationSchedule: true },
  { id: 'dt_pl', code: 'PERSONAL_LOAN', name: 'Préstamo personal', requiresAmortizationSchedule: true },
]

const raw: DebtSummaryResponse[] = [
  { id: 'debt_visa', creditorName: 'Visa Bancolombia *4821', debtTypeCode: 'CREDIT_CARD', principalAmount: 2_340_000, remainingBalance: 2_340_000,
    interestRateMonthly: 2.1, totalInstallments: 2, paidInstallmentsCount: 0, isSettled: false, installments: schedule('debt_visa', 2, 0, '2026-11-05', 1_120_000) },
  { id: 'debt_davivienda', creditorName: 'Libre inversión Davivienda', debtTypeCode: 'FREE_INVESTMENT', principalAmount: 15_120_000, remainingBalance: 13_830_000,
    interestRateMonthly: 1.8, totalInstallments: 36, paidInstallmentsCount: 14, isSettled: false, installments: schedule('debt_davivienda', 36, 14, '2025-09-15', 420_000) },
  { id: 'debt_mama', creditorName: 'Préstamo · mamá', debtTypeCode: 'PERSONAL_LOAN', principalAmount: 3_000_000, remainingBalance: 2_250_000,
    interestRateMonthly: 0, totalInstallments: 12, paidInstallmentsCount: 4, isSettled: false, installments: schedule('debt_mama', 12, 4, '2026-06-30', 250_000) },
]
export const mockDebts: DebtSummary[] = raw.map(withNextDue)

export const mockCardProfile: CreditCardProfile = { debtId: 'debt_visa', financialAccountId: 'acc_visa', creditLimit: 6_000_000, billingCutoffDay: 20, paymentDueDay: 5 }

export const mockGoals: SavingsGoal[] = [
  { id: 'goal_emergency', itemName: 'Fondo de emergencia', holdingAccountName: 'Bolsillo Nu', totalTargetCost: 10_000_000,
    currentSavedAmount: 5_800_000, remainingAmount: 4_200_000, progressPercentage: 58, desiredPurchaseDate: '2027-06-30', priorityOrder: 1,
    isAchieved: false, milestones: [
      { id: 'm1', milestoneName: '3 meses', targetAmount: 3_000_000, isReached: true, reachedAt: '2026-03-01T00:00:00-05:00' },
      { id: 'm2', milestoneName: '5 meses', targetAmount: 5_000_000, isReached: true, reachedAt: '2026-08-01T00:00:00-05:00' },
      { id: 'm3', milestoneName: '7,5 meses', targetAmount: 7_500_000, isReached: false, reachedAt: null }] },
  { id: 'goal_laptop', itemName: 'Portátil nuevo', holdingAccountName: 'Ahorros Bancolombia', totalTargetCost: 4_500_000,
    currentSavedAmount: 1_350_000, remainingAmount: 3_150_000, progressPercentage: 30, desiredPurchaseDate: '2027-03-31', priorityOrder: 2,
    isAchieved: false, milestones: [{ id: 'm4', milestoneName: 'Mitad', targetAmount: 2_250_000, isReached: false, reachedAt: null }] },
]

export const fetchMockDebtTypes = () => wait(mockDebtTypes)
export const fetchMockDebts = () => wait(mockDebts)
export const fetchMockDebt = (id: string) => wait(mockDebts.find((d) => d.id === id) ?? null)
export const fetchMockInstallments = (id: string) => wait(mockDebts.find((x) => x.id === id)?.installments ?? [])
export const fetchMockCardProfile = (id: string) => wait(id === mockCardProfile.debtId ? mockCardProfile : null)
export const fetchMockGoals = () => wait(mockGoals)
export const fetchMockGoal = (id: string) => wait(mockGoals.find((g) => g.id === id) ?? null)
export function mockPayInstallment(installmentId: string) {
  const it = mockDebts.flatMap((d) => d.installments).find((i) => i.id === installmentId)
  if (!it) return Promise.reject(new Error('not found'))
  it.isPaid = true
  return wait(it)
}
