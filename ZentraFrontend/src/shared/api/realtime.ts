import { HubConnectionBuilder, HubConnectionState, LogLevel, type HubConnection } from '@microsoft/signalr'
import { hubUrl } from '@/shared/lib/config'

/** Server → client events on ZentraRealtimeHub. */
export const HUB_EVENTS = {
  dailyLimitUpdated: 'DailyLimitUpdated',
  mobilePaymentCaptured: 'MobilePaymentCaptured',
  budgetThresholdAlert: 'BudgetThresholdAlert',
  weeklyActivitySynced: 'WeeklyActivitySynced',
} as const

export interface WeeklyActivitySyncedEvent {
  activityId: string
  weekMondayDate?: string | null
  previousWeekMondayDate?: string | null
}

/**
 * Builds the hub connection. `accessTokenFactory` → SignalR sends it as `?access_token=` on
 * WebSocket/SSE (server reads it only for /hubs/zentra) and as Bearer on negotiate.
 */
export function createHubConnection(getAccessToken: () => string | null | Promise<string | null>): HubConnection {
  return new HubConnectionBuilder()
    .withUrl(hubUrl, { accessTokenFactory: async () => (await getAccessToken()) ?? '' })
    .withAutomaticReconnect([0, 2_000, 5_000, 10_000, 30_000])
    .configureLogging(import.meta.env.DEV ? LogLevel.Information : LogLevel.Warning)
    .build()
}

export { HubConnectionState }
export type { HubConnection }
