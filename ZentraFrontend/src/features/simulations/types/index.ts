/** Provisional DTOs — TODO(swagger): from BACKEND.md PurchaseSimulationResultResponse + UI compare needs. */
export interface SuggestedCut { categoryId?: string; categoryName: string; amount: number }

export interface PurchaseSimulationRequest {
  itemName: string
  price: number
  installments: number
  /** Fraction: 0.021 = 2.1 %. */
  monthlyRate: number
}

export interface PurchaseSimulationResult {
  requiredMonthlySaving: number
  isViableWithoutCuts: boolean
  suggestedCutsIfShort: SuggestedCut[]
  estimatedMonthlyInstallment: number
  totalInterestPaidIfFinanced: number
  newDailySafeToSpendIfFinanced?: number
  exceedsHealthyDebtRatio: boolean
  // UI compare fields — TODO(swagger): not in BACKEND.md yet
  cashTotal?: number
  cashDiscountRate?: number
  installmentsCount?: number
  monthlyRate?: number
  financedTotal?: number
  debtToIncomeRatio?: number
  healthyDebtRatio?: number
  recommended?: 'CASH' | 'INSTALLMENTS'
}

/** Payoff strategies (Logica.md). NO API endpoint exists — UI shows "API pendiente". */
export type PayoffStrategy = 'SNOWBALL' | 'AVALANCHE'
export interface PayoffSimulationResult { strategy: PayoffStrategy; debtFreeDate?: string; debtFreeLabel?: string; totalInterest: number }
