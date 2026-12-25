import { useEffect, useRef, type ReactNode } from 'react'
import type { CategoryBudgetStatusResponse } from '@/features/budgets/types'
import type { PendingMobileNotificationResponse } from '@/features/transactions/types'
import { INSTITUTIONS } from '@/local/core'
import type { Notice } from '@/local/db'
import { capture } from '@/local/money'
import { saveSnapshot } from '@/local/budget'
import { api, getDb, localEvents, publish } from '@/shared/api/http'
import { invalidate } from '@/shared/api/invalidation'
import { NOTICE_PATHS } from '@/shared/api/paths'
import { bankCapture } from '@/shared/lib/bankCapture'
import { isNative } from '@/shared/lib/platform'
import { usePhoneSync } from './usePhoneSync'
import { formatCop, useSignals, type SignalInput } from '@/shared/ui'

const paymentBanner = (p: PendingMobileNotificationResponse): SignalInput => ({
  kind: 'MobilePaymentCaptured', tone: p.generatedTransactionId ? 'ok' : 'warn',
  title: p.generatedTransactionId ? 'Pago registrado' : 'Pago por clasificar',
  body: `${p.extractedMerchantName ?? p.institutionName} · ${formatCop(p.extractedAmount)}${p.generatedTransactionId ? '' : ' · Asigna una categoría'}`,
  autoHideMs: 8000,
})
const thresholdBanner = (p: CategoryBudgetStatusResponse): SignalInput => ({
  kind: 'BudgetThresholdAlert', tone: p.semaphoreStatus === 'RED' ? 'danger' : 'warn',
  title: p.semaphoreStatus === 'RED' ? `${p.categoryName}: llegaste al 100%` : `${p.categoryName}: Atento`,
  body: p.semaphoreStatus === 'RED' ? 'Puedes reasignar desde otra categoría.' : `Te quedan ${formatCop(Math.max(0, p.availableAmount))}.`,
  autoHideMs: p.semaphoreStatus === 'RED' ? 8000 : 6000,
})
const inboxItem = (n: Notice): SignalInput => {
  const isBudget = n.type === 'BUDGET_THRESHOLD_ALERT'
  return {
    id: `notif-${n.id}`, kind: isBudget ? 'BudgetThresholdAlert' : 'MobilePaymentCaptured', tone: isBudget ? 'danger' : 'warn', title: n.title, body: n.message, inbox: true,
    onDismissed: () => { void api.patch(NOTICE_PATHS.read(n.id)).catch(() => undefined) },
  }
}

let collecting: Promise<void> = Promise.resolve()
/** Files the payments the phone captured while the app was closed. A notice leaves the queue only once it is stored. */
const collectPayments = () => {
  collecting = collecting.then(async () => {
    const { notices } = await bankCapture.pending()
    const db = await getDb()
    for (const notice of notices) {
      publish(await db.run((tx) => { capture(tx, notice); saveSnapshot(tx) }))
      await bankCapture.markDelivered({ id: notice.id })
    }
  }).catch(() => undefined) // they stay queued for the next time
  return collecting
}

/** Turns what happens in the engine and in the bank listener into banners and inbox items. */
export function LocalEventsProvider({ children }: { children: ReactNode }) {
  const { push } = useSignals()
  usePhoneSync()
  const pushRef = useRef(push)
  pushRef.current = push

  useEffect(() => {
    const loadInbox = () => api.get<Notice[]>(NOTICE_PATHS.unread).then((items) => items.forEach((n) => pushRef.current(inboxItem(n)))).catch(() => undefined)
    const offEvents = localEvents.on((e) => {
      pushRef.current(e.name === 'BudgetThresholdAlert' ? thresholdBanner(e.payload as CategoryBudgetStatusResponse) : paymentBanner(e.payload as PendingMobileNotificationResponse))
      void loadInbox()
    })
    void loadInbox()

    // Back on screen the day may have changed, and there may be payments waiting.
    const onVisible = () => {
      if (document.visibilityState !== 'visible') return
      invalidate('dashboard', 'budgets', 'week')
      if (isNative) void collectPayments()
    }
    document.addEventListener('visibilitychange', onVisible)

    const listener = isNative ? bankCapture.addListener('captured', () => void collectPayments()) : null
    if (isNative) {
      void bankCapture.configure({ bankPackages: INSTITUTIONS.map((i) => i.androidPackageName).filter((p): p is string => !!p) }).catch(() => undefined)
      void collectPayments()
    }
    return () => {
      offEvents()
      document.removeEventListener('visibilitychange', onVisible)
      void listener?.then((l) => l.remove())
    }
  }, [])

  return <>{children}</>
}
