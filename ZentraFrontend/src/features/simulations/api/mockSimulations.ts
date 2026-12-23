import type { PurchaseSimulationRequest, PurchaseSimulationResult } from '../types'

const wait = <T,>(v: T) => new Promise<T>((r) => setTimeout(() => r(structuredClone(v)), 400))

/** Matches zentra-design/mocks/simulator.html (Portátil Lenovo Yoga). Static: mock does no math. */
export const mockPurchaseRequest: PurchaseSimulationRequest = { itemName: 'Portátil Lenovo Yoga', price: 4_200_000, installments: 12, monthlyRate: 0.021, cashDiscountRate: 0.05 }
export const mockPurchaseResult: PurchaseSimulationResult = {
  requiredMonthlySaving: 399_600, isViableWithoutCuts: false,
  suggestedCutsIfShort: [
    { categoryName: 'Restaurantes', amount: 120_000 },
    { categoryName: 'Suscripciones', amount: 54_900 },
    { categoryName: 'Salidas', amount: 80_000 },
  ],
  estimatedMonthlyInstallment: 399_600, totalInterestPaidIfFinanced: 595_000, newDailySafeToSpendIfFinanced: 38_500,
  exceedsHealthyDebtRatio: true, cashTotal: 3_990_000, cashDiscountRate: 0.05, installmentsCount: 12, monthlyRate: 0.021,
  financedTotal: 4_795_000, debtToIncomeRatio: 0.34, healthyDebtRatio: 0.3, recommended: 'CASH',
}
export const mockSimulatePurchase = (_req: PurchaseSimulationRequest) => wait(mockPurchaseResult)
