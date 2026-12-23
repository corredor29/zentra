/** DTOs from R2D2 Swagger (zentra-contracts/debts-and-goals-swagger.md, 2026-11-02). camelCase JSON, guid → string, DateOnly → 'YYYY-MM-DD'. */
export type DebtTypeCode = 'CREDIT_CARD' | 'FREE_INVESTMENT' | 'PERSONAL_LOAN'
/** UI-only status, derived on the client (no status field in the API). */
export type DebtStatus = 'PAID' | 'DUE' | 'SOON' | 'OVERDUE'

export interface DebtTypeResponse { id: string; code: DebtTypeCode; name: string; requiresAmortizationSchedule: boolean }

export interface DebtInstallmentResponse {
  id: string; installmentNumber: number; dueDate: string
  principalPortion: number; interestPortion: number; totalInstallmentAmount: number; isPaid: boolean
}

export interface DebtSummaryResponse {
  id: string; creditorName: string; debtTypeCode: DebtTypeCode
  principalAmount: number; remainingBalance: number; interestRateMonthly: number
  totalInstallments: number; paidInstallmentsCount: number; isSettled: boolean
  installments: DebtInstallmentResponse[]
}

/** View model: API summary + fields derived client-side from `installments` (first unpaid by installmentNumber). Not sent by the API. */
export interface DebtSummary extends DebtSummaryResponse { nextDueDate?: string; nextInstallmentAmount?: number }

export interface CreditCardProfileRequest { financialAccountId: string; creditLimit: number; billingCutoffDay: number; paymentDueDay: number }
export interface CreditCardProfileResponse extends CreditCardProfileRequest { debtId: string }

export interface CreateDebtRequest {
  debtTypeId: string; creditorName: string; principalAmount: number; interestRateMonthly: number
  totalInstallments: number; firstInstallmentDueDate: string; creditCardProfile?: CreditCardProfileRequest | null
}

export interface SavingsGoalMilestoneResponse { id: string; milestoneName: string; targetAmount: number; isReached: boolean; reachedAt?: string | null }
export interface SavingsGoalResponse {
  id: string; itemName: string; holdingAccountName: string; totalTargetCost: number; currentSavedAmount: number
  remainingAmount: number; progressPercentage: number; desiredPurchaseDate: string; priorityOrder: number
  isAchieved: boolean; milestones: SavingsGoalMilestoneResponse[]
}
export interface CreateSavingsGoalRequest { holdingAccountId: string; itemName: string; totalTargetCost: number; desiredPurchaseDate: string; priorityOrder?: number }
export interface AddSavingsGoalMilestoneRequest { savingsGoalId: string; milestoneName: string; targetAmount: number }
export interface TransactionDebtSettlementResponse { transactionId: string; debtInstallmentId: string; amountApplied: number }
export interface TransactionGoalDepositResponse { transactionId: string; savingsGoalId: string }
export interface TotalSavedResponse { totalSaved: number }

// Aliases kept for existing component imports.
export type Installment = DebtInstallmentResponse
export type CreditCardProfile = CreditCardProfileResponse
export type SavingsGoal = SavingsGoalResponse
export type Milestone = SavingsGoalMilestoneResponse

/** UI-only (Logica.md). NOT implemented in the API — no preview/confirm endpoint. */
export type ExtraPaymentMode = 'REDUCE_COUNT' | 'REDUCE_AMOUNT'

export interface DebtsOverview {
  debts: DebtSummary[]; goals: SavingsGoal[]; totalRemaining: number
  /** Card profiles keyed by debtId (GET debts/{id}/credit-card-profile per CREDIT_CARD debt). */
  cardProfiles: Record<string, CreditCardProfile | null>
  /** Payoff date: no API (pending). Always undefined for now. */
  debtFreeLabel?: string
}
