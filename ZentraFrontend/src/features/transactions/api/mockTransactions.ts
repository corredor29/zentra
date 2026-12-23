import type { CatalogAccount, CatalogCategory, PendingMobileNotificationResponse, ReconcileMobileNotificationRequest, Tx } from '../types'

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms))

// No global "Varios" category on purpose.
export const mockCategories: CatalogCategory[] = [
  { id: 'cat_market', name: 'Mercado', iconName: 'cart' },
  { id: 'cat_transport', name: 'Transporte', iconName: 'bus' },
  { id: 'cat_restaurants', name: 'Restaurantes', iconName: 'utensils' },
  { id: 'cat_utilities', name: 'Servicios', iconName: 'bulb' },
]

export const mockAccounts: CatalogAccount[] = [
  { id: 'acc_nequi', name: 'Nequi', kind: 'WALLET' },
  { id: 'acc_bancolombia', name: 'Bancolombia Ahorros', kind: 'DEBIT' },
  { id: 'acc_visa', name: 'Tarjeta Visa', kind: 'CREDIT_CARD' },
  { id: 'acc_cash', name: 'Efectivo', kind: 'CASH' },
]

let pending: PendingMobileNotificationResponse[] = [
  { logId: 'log_1', institutionName: 'Nequi', rawNotificationText: 'Pagaste $32.900 con tu Nequi', extractedAmount: 32_900, extractedMerchantName: null, capturedAt: '2026-11-02T09:14:00-05:00', generatedTransactionId: null },
  { logId: 'log_2', institutionName: 'Bancolombia', rawNotificationText: 'Compra por $14.000 aprobada', extractedAmount: 14_000, extractedMerchantName: null, capturedAt: '2026-11-01T19:40:00-05:00', generatedTransactionId: null },
]

const cat = (id: string) => mockCategories.find((c) => c.id === id)!

let txs: Tx[] = [
  { id: 'tx_1', merchant: 'Éxito Laureles', category: cat('cat_market'), amount: 18_600, date: '2026-11-02T11:20:00-05:00', source: 'manual', status: 'POSTED' },
  { id: 'tx_2', merchant: 'Metro de Medellín', category: cat('cat_transport'), amount: 3_000, date: '2026-11-02T07:50:00-05:00', source: 'manual', status: 'POSTED' },
  { id: 'tx_3', merchant: 'Crepes & Waffles', category: cat('cat_restaurants'), account: { id: 'acc_visa', name: 'Tarjeta Visa' }, amount: 64_000, date: '2026-11-01T20:10:00-05:00', source: 'manual', status: 'POSTED' },
  { id: 'tx_4', merchant: 'Gimnasio (actividad)', category: { id: 'cat_health', name: 'Salud', iconName: 'gym' }, amount: 90_000, date: '2026-11-01T08:00:00-05:00', source: 'activity', status: 'POSTED', note: 'desde Mi semana' },
  { id: 'tx_5', merchant: 'EPM', category: cat('cat_utilities'), amount: 140_000, date: '2026-11-01T07:00:00-05:00', source: 'manual', status: 'POSTED' },
]

export const fetchMockTransactions = (delayMs = 400) => wait(delayMs).then(() => structuredClone(txs))
export const fetchMockPending = (delayMs = 300) => wait(delayMs).then(() => structuredClone(pending))
export const getMockPendingSummary = () => ({ count: pending.length, totalAmount: pending.reduce((a, p) => a + p.extractedAmount, 0) })

/** Mock POST /api/transactions/mobile-notifications/reconcile */
export async function mockReconcilePending(req: ReconcileMobileNotificationRequest): Promise<Tx> {
  await wait(500)
  const log = pending.find((p) => p.logId === req.notificationLogId)
  if (!log) throw new Error('La captura ya no está pendiente.')
  const account = mockAccounts.find((a) => a.id === req.financialAccountId)
  const tx: Tx = {
    id: `tx_${Date.now()}`,
    merchant: req.merchant || log.extractedMerchantName || undefined,
    category: cat(req.categoryId),
    account: account ? { id: account.id, name: account.name } : undefined,
    amount: log.extractedAmount,
    date: log.capturedAt,
    source: 'mobile',
    status: 'POSTED',
  }
  pending = pending.filter((p) => p.logId !== log.logId)
  txs = [tx, ...txs]
  return structuredClone(tx)
}

export async function mockCreateTransaction(input: { amount: number; categoryId: string; merchant?: string }): Promise<Tx> {
  await wait(400)
  const tx: Tx = { id: `tx_${Date.now()}`, merchant: input.merchant, category: cat(input.categoryId), amount: input.amount, date: new Date().toISOString(), source: 'manual', status: 'POSTED' }
  txs = [tx, ...txs]
  return structuredClone(tx)
}
