export type TxSource = 'manual' | 'mobile' | 'activity' | 'receipt'
export type TxStatus = 'PENDING' | 'POSTED'

export interface Tx {
  id: string
  merchant?: string
  category?: { id: string; name: string; iconName?: string; colorHex?: string }
  account?: { id: string; name: string }
  /** Positive = expense amount (rendered with "−"). */
  amount: number
  /** ISO datetime. */
  date: string
  source: TxSource
  status: TxStatus
  note?: string
  /** What this movement paid. Deleting it leaves that pending again. */
  linkedTo?: 'installment' | 'goal' | 'fixed'
}

export interface TxGroup { date: string; items: Tx[] }

/** Mirrors PendingMobileNotificationResponse. */
export interface PendingMobileNotificationResponse {
  logId: string
  institutionName: string
  rawNotificationText: string
  extractedAmount: number
  extractedMerchantName?: string | null
  suggestedCategoryId?: string | null
  capturedAt: string
  generatedTransactionId?: string | null
}

/** Mirrors ReconcileMobileNotificationRequest. */
export interface ReconcileMobileNotificationRequest {
  notificationLogId: string
  monthlyPeriodId: string
  financialAccountId: string
  categoryId: string
  merchant?: string
  saveCategoryAsDefaultForMerchant: boolean
}

export interface CatalogCategory { id: string; name: string; iconName?: string }
export interface CatalogAccount { id: string; name: string; kind: 'CASH' | 'DEBIT' | 'CREDIT_CARD' | 'WALLET' }
