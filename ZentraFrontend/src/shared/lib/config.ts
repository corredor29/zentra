const strip = (v?: string) => (v ?? '').trim().replace(/\/+$/, '')
const rawBase = strip(import.meta.env.VITE_API_BASE_URL)

/** Backend base URL without trailing slash ('' when not configured). */
export const apiBaseUrl: string = rawBase

/** Dev server only: true when no base URL is set or VITE_USE_MOCKS=true. Always false in builds. */
export const useMocks: boolean = import.meta.env.DEV && (!rawBase || String(import.meta.env.VITE_USE_MOCKS ?? '').toLowerCase() === 'true')

/** SignalR hub (ZentraRealtimeHub): VITE_HUB_URL, else `${apiBaseUrl}/hubs/zentra`. */
export const hubUrl: string = strip(import.meta.env.VITE_HUB_URL) || `${apiBaseUrl}/hubs/zentra`
