import { ensureDefaultAccountId } from '@/shared/api/accounts'
import { api } from '@/shared/api/http'
import { CATALOG_PATHS, TRANSACTION_PATHS } from '@/shared/api/paths'
import type { CatalogAccount, PendingMobileNotificationResponse, ReconcileMobileNotificationRequest, Tx } from '../types'

type Loose = Record<string, unknown>
const s = (o: Loose, ...k: string[]) => { for (const key of k) if (o[key] != null && o[key] !== '') return String(o[key]); return undefined }
const n = (o: Loose, ...k: string[]) => { for (const key of k) if (o[key] != null) return Number(o[key]); return 0 }

/** POST /api/transactions */
export interface CreateTransactionRequest {
  monthlyPeriodId: string
  financialAccountId: string
  description: string
  totalAmount: number
  isInflow: boolean
  merchantId?: string
  categorySplits?: { categoryId: string; allocatedAmount: number }[]
  debtInstallmentId?: string
  savingsGoalId?: string
  occurredAt?: string
}

/** TransactionResponse — documented name; field names beyond the create request are partly inferred. */
export interface TransactionResponse {
  id: string
  monthlyPeriodId?: string
  financialAccountId?: string
  financialAccountName?: string | null
  description?: string | null
  merchantId?: string | null
  merchantName?: string | null
  totalAmount: number
  isInflow: boolean
  occurredAt?: string
  categorySplits?: { categoryId: string; categoryName?: string | null; iconName?: string | null; colorHex?: string | null; allocatedAmount: number }[]
  debtInstallmentId?: string | null
  savingsGoalId?: string | null
  /** Inferred: origin of the tx (manual / mobile capture / completed activity). */
  source?: string | null
  /** Only on expenses filed from a receipt. */
  recipient?: string | null
  reason?: string | null
  isReconciled?: boolean
  linkedTo?: Tx['linkedTo'] | null
}

/** FinancialAccountResponse — documented name; fields inferred. */
export interface FinancialAccountResponse {
  id: string
  name?: string
  accountName?: string
  accountTypeCode?: string
  institutionName?: string | null
}

export function toTx(o: TransactionResponse & Loose): Tx {
  const split = o.categorySplits?.[0]
  const categoryId = split?.categoryId ?? s(o, 'categoryId')
  const accountId = o.financialAccountId ?? s(o, 'accountId')
  const origin = (o.source ?? s(o, 'origin', 'sourceType') ?? (o.debtInstallmentId ? 'activity' : 'manual')).toLowerCase()
  return {
    id: String(o.id ?? o.transactionId ?? crypto.randomUUID()),
    merchant: o.merchantName ?? o.description ?? undefined,
    category: categoryId ? { id: categoryId, name: split?.categoryName ?? s(o, 'categoryName') ?? '', iconName: split?.iconName ?? undefined, colorHex: split?.colorHex ?? undefined } : undefined,
    account: accountId ? { id: accountId, name: o.financialAccountName ?? s(o, 'accountName') ?? '' } : undefined,
    // Expenses render with "−"; inflows are negative here so <Money value={-amount}> shows them positive.
    amount: Math.abs(Number(o.totalAmount ?? n(o, 'amount'))) * (o.isInflow ? -1 : 1),
    date: o.occurredAt ?? s(o, 'transactionDate', 'createdAt') ?? new Date().toISOString(),
    source: origin === 'receipt' ? 'receipt' : origin.includes('mobile') ? 'mobile' : origin.includes('activ') ? 'activity' : 'manual',
    note: o.reason ?? undefined,
    linkedTo: o.linkedTo ?? undefined,
    status: o.isReconciled === false ? 'PENDING' : 'POSTED',
  }
}

const toAccount = (o: FinancialAccountResponse & Loose): CatalogAccount => {
  const code = (o.accountTypeCode ?? s(o, 'kind', 'type') ?? '').toUpperCase()
  return {
    id: String(o.id ?? o.financialAccountId ?? ''),
    name: o.name ?? o.accountName ?? s(o, 'displayName') ?? 'Cuenta',
    kind: code.includes('CREDIT') ? 'CREDIT_CARD' : code.includes('CASH') ? 'CASH' : code.includes('WALLET') ? 'WALLET' : 'DEBIT',
  }
}

export interface CreateTransactionInput {
  monthlyPeriodId: string
  /** Omit when paying an installment or saving for a goal: those have their own line in the budget. */
  categoryId?: string
  debtInstallmentId?: string
  savingsGoalId?: string
  amount: number
  merchant?: string
  /** Required by API; when omitted the first non-credit account is used (QuickAdd has no picker yet). */
  financialAccountId?: string
}

export interface CreateReceiptInput {
  monthlyPeriodId: string; financialAccountId?: string; categoryId: string; amount: number; recipient: string; reason?: string; occurredAt: string
  /** The user confirmed that it is another payment and not the same one again. */
  allowDuplicate?: boolean
}

export interface UpdateTransactionInput { description: string; reason?: string; totalAmount: number; occurredAt: string; financialAccountId?: string; categoryId?: string }
export interface KnownPerson { name: string; categoryId: string | null }

export const transactionsApi = {
  get: async (id: string) => toTx(await api.get<TransactionResponse & Loose>(TRANSACTION_PATHS.byId(id))),
  update: (id: string, input: UpdateTransactionInput) => api.put<unknown>(TRANSACTION_PATHS.byId(id), input),
  people: () => api.get<KnownPerson[]>(TRANSACTION_PATHS.people),
  list: async (periodId: string) => (await api.get<(TransactionResponse & Loose)[]>(TRANSACTION_PATHS.byPeriod(periodId))).map(toTx),
  pending: () => api.get<PendingMobileNotificationResponse[]>(TRANSACTION_PATHS.pendingMobile),
  reconcile: (req: ReconcileMobileNotificationRequest) => api.post<unknown>(TRANSACTION_PATHS.reconcileMobile, req),
  dismissPending: (id: string) => api.delete<void>(TRANSACTION_PATHS.mobileNotification(id)),
  create: async (input: CreateTransactionInput) => {
    const financialAccountId = input.financialAccountId ?? await ensureDefaultAccountId()
    const body: CreateTransactionRequest = {
      monthlyPeriodId: input.monthlyPeriodId,
      financialAccountId,
      description: input.merchant?.trim() || 'Gasto',
      totalAmount: input.amount,
      isInflow: false,
      categorySplits: input.categoryId ? [{ categoryId: input.categoryId, allocatedAmount: input.amount }] : undefined,
      debtInstallmentId: input.debtInstallmentId,
      savingsGoalId: input.savingsGoalId,
      occurredAt: new Date().toISOString(),
    }
    const res = await api.post<TransactionResponse & Loose>(TRANSACTION_PATHS.create, body)
    return res ? toTx(res) : undefined
  },
  createReceipt: async ({ categoryId, amount, financialAccountId, ...rest }: CreateReceiptInput) => {
    await api.post<unknown>(TRANSACTION_PATHS.receipts, {
      ...rest, totalAmount: amount, financialAccountId: financialAccountId ?? await ensureDefaultAccountId(), categorySplits: [{ categoryId, allocatedAmount: amount }],
    })
  },
  remove: (id: string) => api.delete<void>(TRANSACTION_PATHS.byId(id)),
  accounts: async () => (await api.get<(FinancialAccountResponse & Loose)[]>(CATALOG_PATHS.accounts)).map(toAccount),
}
