import type { ReactNode } from 'react'
import { SignalBannerProvider } from '@/shared/ui'
import { ThemeProvider } from './ThemeProvider'
import { AuthProvider } from './AuthProvider'
import { BankCaptureProvider } from './BankCaptureProvider'
import { RealtimeProvider } from './RealtimeProvider'

export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <ThemeProvider>
      <SignalBannerProvider>
        <AuthProvider>
          <BankCaptureProvider>
            <RealtimeProvider>{children}</RealtimeProvider>
          </BankCaptureProvider>
        </AuthProvider>
      </SignalBannerProvider>
    </ThemeProvider>
  )
}

export { useTheme } from './ThemeProvider'
export { useAuth } from './AuthProvider'
export { useRealtimeStatus } from './RealtimeProvider'
