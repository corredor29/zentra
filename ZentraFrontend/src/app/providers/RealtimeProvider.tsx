import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import { authApi, type RealtimeNotificationResponse } from '@/features/auth'
import type { CategoryBudgetStatusResponse, DailySafeToSpendResponse } from '@/features/budgets/types'
import type { PendingMobileNotificationResponse } from '@/features/transactions/types'
import { invalidate } from '@/shared/api/invalidation'
import { HUB_EVENTS, HubConnectionState, createHubConnection, type HubConnection, type WeeklyActivitySyncedEvent } from '@/shared/api/realtime'
import { refreshSession } from '@/shared/api/http'
import { getAccessToken, readSession } from '@/shared/api/tokenStore'
import { useMocks } from '@/shared/lib/config'
import { formatCop, useSignals, type SignalInput } from '@/shared/ui'
import { useAuth } from './AuthProvider'

export type RealtimeStatus = 'off' | 'connecting' | 'connected' | 'reconnecting' | 'disconnected'
const RealtimeContext = createContext<RealtimeStatus>('off')
export const useRealtimeStatus = () => useContext(RealtimeContext)

// ---- Event → banner mappers ----------------------------------------------------------------
export const bannerFor = {
  dailyLimit: (p: DailySafeToSpendResponse): SignalInput => ({
    kind: 'DailyLimitUpdated', tone: p.remainingToday < 0 ? 'warn' : 'info',
    title: 'Límite diario actualizado',
    body: p.remainingToday < 0 ? `Te pasaste ${formatCop(Math.abs(p.remainingToday))} hoy.` : `Te queda hoy ${formatCop(p.remainingToday)}.`,
  }),
  mobilePayment: (p: PendingMobileNotificationResponse): SignalInput => ({
    kind: 'MobilePaymentCaptured', tone: p.generatedTransactionId ? 'ok' : 'warn',
    title: p.generatedTransactionId ? 'Pago registrado' : 'Pago por clasificar',
    body: `${p.extractedMerchantName ?? p.institutionName} · ${formatCop(p.extractedAmount)}${p.generatedTransactionId ? '' : ' · Asigna una categoría'}`,
    autoHideMs: 0,
  }),
  threshold: (p: CategoryBudgetStatusResponse): SignalInput => ({
    kind: 'BudgetThresholdAlert', tone: p.semaphoreStatus === 'RED' ? 'danger' : 'warn',
    title: p.semaphoreStatus === 'RED' ? `${p.categoryName}: llegaste al 100%` : `${p.categoryName}: Atento`,
    body: p.semaphoreStatus === 'RED' ? 'Puedes reasignar desde otra categoría.' : `Te quedan ${formatCop(Math.max(0, p.availableAmount))}.`,
    autoHideMs: p.semaphoreStatus === 'RED' ? 0 : 6000,
  }),
  weekly: (_p: WeeklyActivitySyncedEvent): SignalInput => ({
    kind: 'WeeklyActivitySynced', tone: 'ok', title: 'Tu semana se actualizó',
  }),
  unread: (n: RealtimeNotificationResponse): SignalInput => ({
    id: `notif-${n.id}`,
    kind: n.type === 'BUDGET_THRESHOLD_ALERT' ? 'BudgetThresholdAlert' : 'MobilePaymentCaptured',
    tone: n.type === 'BUDGET_THRESHOLD_ALERT' ? 'danger' : 'warn',
    title: n.title ?? (n.type === 'BUDGET_THRESHOLD_ALERT' ? 'Alerta de presupuesto' : 'Pago por clasificar'),
    body: n.message ?? undefined,
    autoHideMs: 0,
  }),
}

/** Connects to /hubs/zentra while authenticated (real API only) and maps events to banners + refetch. */
export function RealtimeProvider({ children }: { children: ReactNode }) {
  const { isAuthenticated } = useAuth()
  const { push } = useSignals()
  const [status, setStatus] = useState<RealtimeStatus>('off')
  const connRef = useRef<HubConnection | null>(null)
  const pushRef = useRef(push)
  pushRef.current = push

  useEffect(() => {
    if (useMocks || !isAuthenticated) { setStatus('off'); return }
    let disposed = false

    const reconcileUnread = async () => {
      try {
        const items = await authApi.unreadNotifications()
        for (const n of items) {
          pushRef.current({ ...bannerFor.unread(n), onDismissed: () => { void authApi.markNotificationRead(n.id).catch(() => undefined) } })
        }
      } catch { /* best-effort */ }
      invalidate('dashboard', 'budgets', 'pending', 'transactions', 'week')
    }

    const tokenFactory = async () => {
      const s = readSession()
      if (s && Date.parse(s.expiresAt) - Date.now() < 30_000) return (await refreshSession())?.accessToken ?? null
      return getAccessToken()
    }

    const conn = createHubConnection(tokenFactory)
    connRef.current = conn

    conn.on(HUB_EVENTS.dailyLimitUpdated, (p: DailySafeToSpendResponse) => { pushRef.current(bannerFor.dailyLimit(p)); invalidate('dashboard') })
    conn.on(HUB_EVENTS.mobilePaymentCaptured, (p: PendingMobileNotificationResponse) => { pushRef.current(bannerFor.mobilePayment(p)); invalidate('pending', 'transactions', 'dashboard') })
    conn.on(HUB_EVENTS.budgetThresholdAlert, (p: CategoryBudgetStatusResponse) => { pushRef.current(bannerFor.threshold(p)); invalidate('budgets', 'dashboard') })
    conn.on(HUB_EVENTS.weeklyActivitySynced, (p: WeeklyActivitySyncedEvent) => { pushRef.current(bannerFor.weekly(p)); invalidate('week') })

    conn.onreconnecting(() => setStatus('reconnecting'))
    conn.onreconnected(() => { setStatus('connected'); void reconcileUnread() })
    conn.onclose(() => { if (!disposed) setStatus('disconnected') })

    setStatus('connecting')
    conn.start()
      .then(() => { if (!disposed) { setStatus('connected'); void reconcileUnread() } })
      .catch(() => { if (!disposed) setStatus('disconnected') })

    const onVisible = () => {
      if (document.visibilityState !== 'visible') return
      if (conn.state === HubConnectionState.Disconnected) {
        conn.start().then(() => setStatus('connected')).catch(() => undefined)
      }
      void reconcileUnread()
    }
    document.addEventListener('visibilitychange', onVisible)

    return () => {
      disposed = true
      document.removeEventListener('visibilitychange', onVisible)
      void conn.stop()
      connRef.current = null
    }
  }, [isAuthenticated])

  return <RealtimeContext.Provider value={status}>{children}</RealtimeContext.Provider>
}
