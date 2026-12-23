import { budgetsApi } from '@/features/budgets/api/budgetsApi'
import { api } from '@/shared/api/http'
import { SIMULATION_PATHS } from '@/shared/api/paths'
import { useMocks } from '@/shared/lib/config'
import * as mock from './mockSimulations'
import type { PurchaseSimulationRequest, PurchaseSimulationResult, SuggestedCut } from '../types'

// TODO(swagger): shapes provisional. Normalizers accept camelCase or PascalCase. No client-side amortization/ratio math.
type Loose = Record<string, unknown>
const pick = (o: Loose, k: string) => o[k] ?? o[k.charAt(0).toUpperCase() + k.slice(1)]
const n = (o: Loose, ...k: string[]) => { for (const key of k) { const v = pick(o, key); if (v != null) return Number(v) } return undefined }
const s = (o: Loose, ...k: string[]) => { for (const key of k) { const v = pick(o, key); if (v != null) return String(v) } return undefined }
const arr = (v: unknown): Loose[] => (Array.isArray(v) ? v : [])

const toPurchase = (o: Loose): PurchaseSimulationResult => ({
  requiredMonthlySaving: n(o, 'requiredMonthlySaving') ?? 0,
  isViableWithoutCuts: Boolean(pick(o, 'isViableWithoutCuts')),
  suggestedCutsIfShort: arr(pick(o, 'suggestedCutsIfShort')).map((c): SuggestedCut => ({
    categoryId: s(c, 'categoryId'), categoryName: s(c, 'categoryName', 'name') ?? '', amount: n(c, 'amount', 'suggestedCutAmount') ?? 0 })),
  estimatedMonthlyInstallment: n(o, 'estimatedMonthlyInstallment') ?? 0,
  totalInterestPaidIfFinanced: n(o, 'totalInterestPaidIfFinanced') ?? 0,
  newDailySafeToSpendIfFinanced: n(o, 'newDailySafeToSpendIfFinanced'),
  exceedsHealthyDebtRatio: Boolean(pick(o, 'exceedsHealthyDebtRatio')),
  cashTotal: n(o, 'cashTotal'), cashDiscountRate: n(o, 'cashDiscountRate'), installmentsCount: n(o, 'installmentsCount'),
  monthlyRate: n(o, 'monthlyRate'), financedTotal: n(o, 'financedTotal', 'totalFinanced'),
  debtToIncomeRatio: n(o, 'debtToIncomeRatio'), healthyDebtRatio: n(o, 'healthyDebtRatio'),
  recommended: s(o, 'recommended')?.toUpperCase() as PurchaseSimulationResult['recommended'],
})

const real = {
  simulatePurchase: async (req: PurchaseSimulationRequest): Promise<PurchaseSimulationResult> => {
    const period = await budgetsApi.getCurrentPeriod()
    const result = toPurchase(await api.post<Loose>(SIMULATION_PATHS.purchase, {
      monthlyPeriodId: period.id, itemName: req.itemName, targetAmount: req.price,
      desiredMonths: req.installments, creditInterestRateMonthly: req.monthlyRate * 100,
    }))
    // The API answers with the installment; the compare card also shows the terms that were asked for.
    return { ...result, installmentsCount: req.installments, monthlyRate: req.monthlyRate, financedTotal: req.price + result.totalInterestPaidIfFinanced }
  },
  // Payoff (snowball/avalanche): no endpoint in Swagger — removed. See usePayoffSimulation stub.
}
const mocked: typeof real = { simulatePurchase: mock.mockSimulatePurchase }

export const simulationsApi: typeof real = useMocks ? mocked : real
